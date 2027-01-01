---
name: fullerene-docs
description: Write a getting started, installation or setup page, or show statuses such as a support table, on an Rspress site that uses the Fullerene theme (@c60/rspress). Covers PackageManagerTabs, ReleaseDownload, Prompt, CdnTabs, BundlerTabs, IconIndicator and ShapeIndicator.
---

# Getting started pages with Fullerene

Fullerene (`@c60/rspress`) is an Rspress v2 theme. When you write a getting started page for a site that uses it, use the theme's components for the steps below instead of plain code blocks or hand-made tabs.

## Before you write

1. Check that the site's `theme/index.tsx` contains `export * from '@c60/rspress/theme';`. `BundlerTabs`, `ReleaseDownload`, `IconIndicator` and `ShapeIndicator` don't exist without it. If it is missing, add it, and keep the exports that are already there.
2. Read the documented package's `package.json`, build output and README. Take the package name, entry points, file paths and options from there. Don't guess them.
3. Import the components from `@rspress/core/theme` in the MDX file. The page has to be `.mdx`, not `.md`.

## Which components to use

| Content                           | Component            | When                                                                       |
| --------------------------------- | -------------------- | -------------------------------------------------------------------------- |
| Install command                   | `PackageManagerTabs` | Always, if the package is installed from npm                               |
| Download of a desktop app         | `ReleaseDownload`    | The project publishes macOS, Windows or Linux files in its GitHub releases |
| Setup instructions for an AI tool | `Prompt`             | Always                                                                     |
| Loading the package from a CDN    | `CdnTabs`            | The published package has CSS or JavaScript files that a browser can load  |
| Bundler configuration             | `BundlerTabs`        | The package is for bundlers, such as a plugin, or needs bundler settings   |

Wherever a page shows a status, also use `IconIndicator` or `ShapeIndicator`. See [Statuses](#statuses).

Leave out the sections whose condition doesn't hold. For example, a Node.js library gets no `CdnTabs`.

Put them in this order: install or download, prompt, bundler configuration, first use, CDN.

## Install command

Write the command without the package manager's name. The component rewrites it for each one:

```mdx
<PackageManagerTabs command="install -D my-plugin" />
```

Use `dlx` for a package that is run without installing it: `<PackageManagerTabs command="create-my-app@latest" dlx />`.

## Download of a desktop app

Set the repository in the Rspress config, and use the component without props:

```ts
pluginFullerene({ release: 'owner/name' });
```

```mdx
<ReleaseDownload />
```

- GitHub is asked only in a build for a tag in GitHub Actions. Other builds show a link to the latest release's page, which is right for local development.
- The workflow that deploys the site has to run for the tag, after the release is published (not a draft) with all its files. If one workflow does both, give the site's job `needs:` on the release's job. If a person publishes the release, use `on: release: types: [published]`.
- Don't also deploy the site on pushes to a branch. Such a deployment replaces the files with the link.
- Pass `GITHUB_TOKEN: ${{ github.token }}` in `env` to the build step.
- The file names have to tell the platform: by an extension such as `.dmg`, `.msi` or `.deb`, or by a word such as `macos`, `windows` or `linux` in the name of an archive.
- Don't write version numbers or links to release files on the page. They go out of date with the next release.

## Prompt

Give the reader a prompt that makes their AI agent do the whole setup. Name the package, the files to change, and how to check the result. It must make sense without the page:

```mdx
<Prompt
  title="Set up my-plugin"
  description="Copy this prompt and send it to your AI agent."
  prompt={`Add my-plugin to this project.

1. Install my-plugin as a dev dependency with the project's package manager.
2. Find the project's bundler and add myPlugin() to the plugins in its configuration file.
3. Run the build and check that it passes.`}
   />
```

Keep the prompt in step with the manual instructions on the page.

## Bundler configuration

Give each `Tab` a `value`: `rstack` or `vite`. The tab gets the bundler's icon and name, and its JavaScript and TypeScript code blocks are named `rstack.config.ts` or `vite.config.ts`, so leave out `label` and `filename`:

````mdx
<BundlerTabs>
<Tab value="rstack">

```ts
import { define } from 'rstack';
import { myPlugin } from 'my-plugin/rsbuild';

define.app({
  plugins: [myPlugin()]
});
```

</Tab>
<Tab value="vite">

```ts
import { defineConfig } from 'vite';
import { myPlugin } from 'my-plugin/vite';

export default defineConfig({
  plugins: [myPlugin()]
});
```

</Tab>
</BundlerTabs>
````

- Keep the blank lines around the code blocks, or MDX doesn't parse them as Markdown.
- Set `filename` on a code block that shows another file, such as `filename="src/main.ts"`.
- Show only the bundlers that the package supports.
- For a bundler other than these two, add a `Tab` with its own `value` and `label`, and set `filename` on its code blocks.

## CDN

List the files as paths from the package's root. The component writes the `<link>` and `<script>` tags for jsDelivr and unpkg:

```mdx
<CdnTabs package="my-library@1" files={['dist/style.css', 'dist/index.umd.js']} />
```

Check that the files are in the published package (`npm pack --dry-run`), and pin at least the major version.

## Statuses

Show statuses with `IconIndicator` or `ShapeIndicator` instead of emoji (✅, ❌, ⚠️), colored text or a bare "Yes" and "No". Both pair a symbol with a label, so the status doesn't depend on color alone.

| Component        | Use it for                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `IconIndicator`  | A status that needs attention and has room: supported platforms, results of a check, progress    |
| `ShapeIndicator` | Small spaces and long lists that readers scan: severity, priority, the stability of each feature |

```mdx
| Platform | Support                                                |
| -------- | ------------------------------------------------------ |
| macOS    | <IconIndicator kind="succeeded" label="Supported" />   |
| Windows  | <IconIndicator kind="caution-minor" label="Partial" /> |
| Linux    | <IconIndicator kind="failed" label="Not supported" />  |

| Option  | Stability                                               |
| ------- | ------------------------------------------------------- |
| `cache` | <ShapeIndicator kind="stable" label="Stable" />         |
| `watch` | <ShapeIndicator kind="cautious" label="Experimental" /> |
```

- `IconIndicator` takes these `kind`s: `failed`, `caution-major`, `caution-minor`, `undefined`, `succeeded`, `normal`, `in-progress`, `incomplete`, `not-started`, `pending`, `unknown`, `informative`.
- `ShapeIndicator` takes these: `failed`, `critical`, `high`, `medium`, `low`, `cautious`, `undefined`, `stable`, `informative`, `incomplete`, `draft`.
- Choose the `kind` by its meaning, not its color, and use the same `kind` and `label` for the same status across the site.
- Write the `label` in the page's language, and say what the status means there, such as "Supported" rather than "Succeeded".
- Use one of the two components within a table or list. Don't mix them.
- Keep the label visible. Set `compact`, which moves it into a tooltip, only where there is no room for it.
- Don't use them as decoration, or for notes and warnings in running text. Use a callout such as `:::warning` for those.

## Check the result

Run the site's documentation build and fix every error. Then make sure that all commands, option names and file paths on the page match the package.
