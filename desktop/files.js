// Save files on disk. A save is written beside the old one and then swapped in, so a crash or a power cut
// leaves either the old save or the new one, never half of one.
const fs = require('fs'), path = require('path');
module.exports = dir => {
  const file = key => { if (!/^[a-z0-9-]{1,40}$/.test(key)) throw new Error('bad save name'); return path.join(dir, key + '.json'); };
  return {
    // No file yet means a new player. Any other problem is passed on, so the game knows not to write over it.
    load(key) { try { return fs.readFileSync(file(key), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } },
    save(key, text) {
      const to = file(key), tmp = to + '.new'; if (typeof text !== 'string' || text.length > 2e7) throw new Error('bad save'); JSON.parse(text);
      fs.mkdirSync(dir, { recursive: true }); const f = fs.openSync(tmp, 'w'); try { fs.writeFileSync(f, text); fs.fsyncSync(f); } finally { fs.closeSync(f); } fs.renameSync(tmp, to);
    },
  };
};
