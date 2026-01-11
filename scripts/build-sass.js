
const fs = require('fs');
const path = require('path');
const sass = require('sass');

// const src = process.argv[2] || path.resolve(__dirname, '../src/scss/custom_colors.scss');
// const dest = process.argv[3] || path.resolve(__dirname, '../src/styles/css/custom_colors.css');

let scss=["custom_colors", "create_account", "login", "savings"];
try {
  for (let sc of scss) {
    let src= path.resolve(__dirname,`../src/scss/${sc}.scss`);
    let dest= path.resolve(__dirname,`../src/styles/css/${sc}.css`);
    const result = sass.compile(src, { style: 'expanded' });
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, result.css);
    console.log(`Wrote ${dest}`);
    process.exit(0);
  }
} catch (err) {
  console.error('Sass build failed:', err);
  process.exit(1);
}