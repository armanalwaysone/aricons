
import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { optimize } from "svgo";
import { z } from "zod";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/admin-auth";

// const schema = z.object({
//   name: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
//   category: z.string().trim().min(1).max(60),
//   tags: z.array(z.string().trim().min(1).max(40)).max(30),
//   svgs: z.object({
//     regular: z.string().optional(),
//     thin: z.string().optional(),
//     bold: z.string().optional()
//   }).refine((value) => Object.values(value).some(Boolean))
// });

// const styles = ["regular", "thin", "bold"] as const;

const schema = z.object({
  name: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60),
  svgs: z.object({
    regular: z.string().optional(),
    solid: z.string().optional()
  }).refine((value) => Object.values(value).some(Boolean))
});

const styles = ["regular", "solid"] as const;

export async function GET(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;
    const branch = process.env.GITHUB_BRANCH || "main";
    const token = process.env.GITHUB_TOKEN;

    if (!owner || !repo || !token) {
      throw new Error("GitHub configuration is incomplete.");
    }

    const octokit = new Octokit({ auth: token });

    const [metadataResponse, reference] = await Promise.all([
      octokit.repos.getContent({
        owner,
        repo,
        path: "packages/icons/icons-data.json",
        ref: branch
      }),
      octokit.git.getRef({
        owner,
        repo,
        ref: `heads/${branch}`
      })
    ]);

    if (Array.isArray(metadataResponse.data) || metadataResponse.data.type !== "file") {
      throw new Error("Invalid icon metadata.");
    }

    const metadata = JSON.parse(
      Buffer.from(metadataResponse.data.content, "base64").toString("utf8")
    );

    const tree = await octokit.git.getTree({
      owner,
      repo,
      tree_sha: reference.data.object.sha,
      recursive: "true"
    });

    const styles = new Map<string, string[]>();

    for (const file of tree.data.tree) {
      const match = file.path?.match(/^svgs\/(regular|solid)\/(.+)\.svg$/);

      if (!match) continue;

      const [, style, name] = match;

      if (!styles.has(name)) styles.set(name, []);

      styles.get(name)!.push(style);
    }

    const order = metadata.order || [];

    const icons = Object.entries(metadata.icons || {})
      .map(([name, data]: [string, any]) => ({
        name,
        category: data.category || "General",
        tags: data.tags || [],
        styles: styles.get(name) || []
      }))
      .filter((icon) => icon.styles.length > 0)
      .sort((a, b) => {
        const aIndex = order.indexOf(a.name);
        const bIndex = order.indexOf(b.name);

        if (aIndex === -1 && bIndex === -1) {
          return a.name.localeCompare(b.name);
        }

        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;

        return aIndex - bIndex;
      })
      .map((icon, index) => ({
        serial: index + 1,
        ...icon
      }));

    return NextResponse.json({ icons });
  } catch (error) {
    console.error("Icon loading failed:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load icons."
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const session = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = schema.parse(await request.json());
    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;
    const branch = process.env.GITHUB_BRANCH || "main";
    const token = process.env.GITHUB_TOKEN;

    if (!owner || !repo || !token) {
      throw new Error("GitHub configuration is incomplete.");
    }

    const octokit = new Octokit({ auth: token });

    const optimizedSvgs: Record<string, string> = {};

    for (const style of styles) {
      const svg = body.svgs[style];

      if (!svg) continue;

      if (
        svg.length > 500000 ||
        !/<svg[\s>]/i.test(svg) ||
        /<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:/i.test(svg) ||
        /(?:href|xlink:href)\s*=\s*["']\s*(?:https?:|\/\/|data:)/i.test(svg)
      ) {
        return NextResponse.json(
          { error: `Invalid or unsafe SVG: ${style}` },
          { status: 400 }
        );
      }

    //   const result = optimize(svg, {
    //     multipass: true,
    //     plugins: [
    //       {
    //         name: "preset-default",
    //         params: {
    //           overrides: {
    //             removeViewBox: false
    //           }
    //         }
    //       }
    //     ]
    //   });
    const result = optimize(svg, {
    multipass: true,
    plugins: [
        "preset-default"
    ]
    });

      optimizedSvgs[style] = result.data;
    }

    const dataPath = "packages/icons/icons-data.json";
    let iconData: { icons: Record<string, { category: string; tags: string[] }> } = {
      icons: {}
    };

    try {
      const existing = await octokit.repos.getContent({
        owner,
        repo,
        path: dataPath,
        ref: branch
      });

      if (!Array.isArray(existing.data) && existing.data.type === "file") {
        iconData = JSON.parse(
          Buffer.from(existing.data.content, "base64").toString("utf8")
        );
      }
    } catch (error) {
      if ((error as { status?: number }).status !== 404) throw error;
    }

    const previous = iconData.icons[body.name];

    iconData.icons[body.name] = {
      category: previous?.category || "General",
      tags: [...new Set([body.name, ...(previous?.tags || [])])]
    };

    const { data: reference } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${branch}`
    });

    const { data: parentCommit } = await octokit.git.getCommit({
      owner,
      repo,
      commit_sha: reference.object.sha
    });

    const entries = [];

    for (const style of styles) {
      const svg = optimizedSvgs[style];

      if (!svg) continue;

      const blob = await octokit.git.createBlob({
        owner,
        repo,
        content: svg,
        encoding: "utf-8"
      });

      entries.push({
        path: `svgs/${style}/${body.name}.svg`,
        mode: "100644" as const,
        type: "blob" as const,
        sha: blob.data.sha
      });
    }

    const metadataBlob = await octokit.git.createBlob({
      owner,
      repo,
      content: `${JSON.stringify(iconData, null, 2)}\n`,
      encoding: "utf-8"
    });

    entries.push({
      path: dataPath,
      mode: "100644" as const,
      type: "blob" as const,
      sha: metadataBlob.data.sha
    });

    const { data: tree } = await octokit.git.createTree({
      owner,
      repo,
      base_tree: parentCommit.tree.sha,
      tree: entries
    });

    const { data: commit } = await octokit.git.createCommit({
      owner,
      repo,
      message: `Add or update icon: ${body.name}`,
      tree: tree.sha,
      parents: [reference.object.sha]
    });

    await octokit.git.updateRef({
      owner,
      repo,
      ref: `heads/${branch}`,
      sha: commit.sha
    });

    return NextResponse.json({
      success: true,
      name: body.name,
      styles: Object.keys(optimizedSvgs),
      commit: commit.sha
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid icon data." },
        { status: 400 }
      );
    }

    console.error("Icon upload failed:", error);

    return NextResponse.json(
      { error: "Icon upload failed. Check server configuration." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const session = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = z.object({
      order: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(10000)
    }).parse(await request.json());

    if (new Set(body.order).size !== body.order.length) {
      return NextResponse.json({ error: "Duplicate icon names." }, { status: 400 });
    }

    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;
    const branch = process.env.GITHUB_BRANCH || "main";
    const token = process.env.GITHUB_TOKEN;

    if (!owner || !repo || !token) {
      throw new Error("GitHub configuration is incomplete.");
    }

    const octokit = new Octokit({ auth: token });

    const { data: file } = await octokit.repos.getContent({
      owner,
      repo,
      path: "packages/icons/icons-data.json",
      ref: branch
    });

    if (Array.isArray(file) || file.type !== "file") {
      throw new Error("Invalid metadata file.");
    }

    const metadata = JSON.parse(
      Buffer.from(file.content, "base64").toString("utf8")
    );

    const existingNames = Object.keys(metadata.icons || {});

    if (
      existingNames.length !== body.order.length ||
      existingNames.some((name: string) => !body.order.includes(name))
    ) {
      return NextResponse.json(
        { error: "Icon list changed. Refresh and try again." },
        { status: 409 }
      );
    }

    metadata.order = body.order;

    const { data: reference } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${branch}`
    });

    const { data: parent } = await octokit.git.getCommit({
      owner,
      repo,
      commit_sha: reference.object.sha
    });

    const blob = await octokit.git.createBlob({
      owner,
      repo,
      content: `${JSON.stringify(metadata, null, 2)}\n`,
      encoding: "utf-8"
    });

    const tree = await octokit.git.createTree({
      owner,
      repo,
      base_tree: parent.tree.sha,
      tree: [{
        path: "packages/icons/icons-data.json",
        mode: "100644",
        type: "blob",
        sha: blob.data.sha
      }]
    });

    const commit = await octokit.git.createCommit({
      owner,
      repo,
      message: "Update icon display order",
      tree: tree.data.sha,
      parents: [reference.object.sha]
    });

    await octokit.git.updateRef({
      owner,
      repo,
      ref: `heads/${branch}`,
      sha: commit.data.sha
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid order data." }, { status: 400 });
    }

    console.error("Icon reorder failed:", error);

    return NextResponse.json(
      { error: "Unable to save icon order." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const session = request.cookies.get(ADMIN_COOKIE)?.value;

  if (!verifyAdminSession(session)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = z.object({
      name: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    }).parse(await request.json());

    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;
    const branch = process.env.GITHUB_BRANCH || "main";
    const token = process.env.GITHUB_TOKEN;

    if (!owner || !repo || !token) {
      throw new Error("GitHub configuration is incomplete.");
    }

    const octokit = new Octokit({ auth: token });

    const { data: reference } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${branch}`
    });

    const { data: parent } = await octokit.git.getCommit({
      owner,
      repo,
      commit_sha: reference.object.sha
    });

    const { data: tree } = await octokit.git.getTree({
      owner,
      repo,
      tree_sha: parent.tree.sha,
      recursive: "true"
    });

    const dataPath = "packages/icons/icons-data.json";
    const metadataFile = tree.tree.find((file) => file.path === dataPath);

    if (!metadataFile?.sha) {
      throw new Error("Icon metadata not found.");
    }

    const { data: metadataResponse } = await octokit.repos.getContent({
      owner,
      repo,
      path: dataPath,
      ref: branch
    });

    if (Array.isArray(metadataResponse) || metadataResponse.type !== "file") {
      throw new Error("Invalid metadata file.");
    }

    const metadata = JSON.parse(
      Buffer.from(metadataResponse.content, "base64").toString("utf8")
    );

    if (!metadata.icons?.[body.name]) {
      return NextResponse.json({ error: "Icon not found." }, { status: 404 });
    }

    delete metadata.icons[body.name];

    if (Array.isArray(metadata.order)) {
      metadata.order = metadata.order.filter(
        (name: string) => name !== body.name
      );
    }

    const blob = await octokit.git.createBlob({
      owner,
      repo,
      content: `${JSON.stringify(metadata, null, 2)}\n`,
      encoding: "utf-8"
    });


    const entries: {
    path: string;
    mode: "100644";
    type: "blob";
    sha: string | null;
    }[] = tree.tree
    // const entries = tree.tree
      .filter((file) =>
        new RegExp(`^svgs/(regular|thin|bold)/${body.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.svg$`).test(
          file.path || ""
        )
      )
      .map((file) => ({
        path: file.path!,
        mode: "100644" as const,
        type: "blob" as const,
        sha: null
      }));

    entries.push({
      path: dataPath,
      mode: "100644",
      type: "blob",
      sha: blob.data.sha
    });

    const newTree = await octokit.git.createTree({
      owner,
      repo,
      base_tree: parent.tree.sha,
      tree: entries
    });

    const commit = await octokit.git.createCommit({
      owner,
      repo,
      message: `Delete icon: ${body.name}`,
      tree: newTree.data.sha,
      parents: [reference.object.sha]
    });

    await octokit.git.updateRef({
      owner,
      repo,
      ref: `heads/${branch}`,
      sha: commit.data.sha
    });

return NextResponse.json({ success: true, name: body.name });
  } catch (error) {
    console.error("Icon update failed:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid icon name." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Icon update failed." },
      { status: 500 }
    );
  }
}