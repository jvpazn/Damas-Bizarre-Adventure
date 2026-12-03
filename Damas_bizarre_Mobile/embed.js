// Lê game.html (seu jogo), injeta patch.inject.js antes de </body>
// e gera gameHtml.js (string), que o App.js carrega na WebView.
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'game.html'), 'utf8');
const patch = fs.readFileSync(path.join(__dirname, 'patch.inject.js'), 'utf8');
const i = html.lastIndexOf('</body>');
if (i < 0) throw new Error('</body> não encontrado em game.html');
const out = html.slice(0, i) + '<script>\n' + patch + '\n</script>\n' + html.slice(i);
fs.writeFileSync(path.join(__dirname, 'gameHtml.js'), 'module.exports = { html: ' + JSON.stringify(out) + ' };\n');
console.log('gameHtml.js gerado (' + out.length + ' bytes)');