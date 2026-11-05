const fs = require('fs');
let content = fs.readFileSync('src/pages/customer/GiftBox.jsx', 'utf8');

const dynamicGrid = `<div className="grid grid-cols-2 gap-space-xs">
  {compartments.map((comp, i) => (
    comp ? (
      <div key={i} className="relative bg-charcoal-espresso/70 rounded-lg p-space-xs flex flex-col justify-between h-40 shadow-inner group">
        <div className="h-20 w-full rounded overflow-hidden relative">
          <img className="w-full h-full object-cover" src={comp.img} />
          <button onClick={() => removeCompartment(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors" type="button">
            <span className="material-symbols-outlined text-[12px] pointer-events-none">close</span>
          </button>
        </div>
        <div className="flex flex-col mt-1">
          <span className="font-label-caps text-label-caps text-gold-radiant text-[9px] uppercase">{comp.type}</span>
          <p className="font-title-editorial text-title-editorial text-pure-white text-[13px] leading-tight truncate">{comp.name}</p>
          <span className="font-label-caps text-label-caps text-cream-alabaster/70 text-[10px]">AED {comp.price}</span>
        </div>
      </div>
    ) : (
      <button key={i} className="relative bg-burgundy-royal/40 hover:bg-burgundy-royal/60 rounded-lg p-space-xs flex flex-col items-center justify-center gap-1.5 text-center transition-all group" type="button">
        <div className="w-9 h-9 rounded-full bg-gold-burnished/20 text-gold-radiant flex items-center justify-center group-hover:scale-110 transition-transform">
          <span className="material-symbols-outlined text-[20px]">add</span>
        </div>
        <span className="font-label-caps text-label-caps text-gold-radiant uppercase text-[10px]">Tap To Fill Slot {i+1}</span>
      </button>
    )
  ))}
</div>`;

const startIdx = content.indexOf('<div className="grid grid-cols-2 gap-space-xs">');
const endStr = '{/* Quick Confection Picker Tray Triggered by Slot 4 */}';
const endCommentIdx = content.indexOf(endStr);
const endIdx = content.lastIndexOf('</div>', endCommentIdx);

if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
  content = content.substring(0, startIdx) + dynamicGrid + '\n' + content.substring(endIdx + 6);
  fs.writeFileSync('src/pages/customer/GiftBox.jsx', content);
  console.log('Successfully replaced grid in GiftBox.jsx');
} else {
  console.log('Failed to find indices', {startIdx, endCommentIdx, endIdx});
}
