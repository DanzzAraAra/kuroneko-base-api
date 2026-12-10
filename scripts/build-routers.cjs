const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const root = path.resolve('router');
const output = path.resolve('dist/router');

function findRouters(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const file = path.join(dir, entry.name);

        if (entry.isDirectory()) return findRouters(file);
        return entry.isFile() && entry.name.endsWith('.ts') ? [file] : [];
    });
}

async function main() {
    const entryPoints = findRouters(root);

    if (!entryPoints.length) {
        console.log('No router files found');
        return;
    }

    fs.rmSync(output, { recursive: true, force: true });

    await esbuild.build({
        entryPoints,
        outbase: root,
        outdir: output,
        bundle: true,
        platform: 'node',
        format: 'cjs',
        target: 'node24'
    });

    console.log(`Bundled ${entryPoints.length} routers`);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
