const fs = require('fs');
let content = fs.readFileSync('src/pages/customer/GiftBox.jsx', 'utf8');

const setupCode = `import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const GiftBox = () => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const boxes = {
    'burgundy': { name: 'The Royal Burgundy Leatherette', price: 210, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASNfegKIbMI80YIWPses4xVaUD16A5nCXGoHgEqYIHX0jirxFQd1ap0v0OPosEXprgQ-XcaB-82vv_0Gs_sTEDYfimGvNoTYyXQdaZ5cqrDsOE9m9GlmyhH6SdviOrDDnTpkaAjXiuP4kwCGFhZvESlMjaPqHHs4zGGSX0BQjXpFibIB5L2Z3Iy2wfDduI7VewpYb9oHE3l0rxKo1Jzkg5OwziIly46dUUoWEzNkN3UI4q3-R2LnDS7A' },
    'emerald': { name: 'Imperial Emerald Coffret', price: 255, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1XWixS1hLNJcHRivh1f0Ag9gj8Q7HoO94HP64LD1ThcvcL39VK51hpd5DH3dCzLdmq8X_oAFk1zPxONvK3c-LkFVfNlxbHrZiKEMkKMNdO8Ou9_rdXzLWHQll_EyxOlQh3i1-AUlKu-igVht4426ueV_fAL-oDtlClWYph1vPyPjiq3CsXYI6RXGeR6zXSgkIP2wLyP-89ipjaHvnPyOW_kE93sy5B0YIt678Shdg0yGMhRzjmDHopw' },
    'heritage': { name: 'Heritage Mother-of-Pearl Chest', price: 420, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAuFalZbi_KeFaHELj1WOJsLRLt7-u96aAl3Zqsoa7GIg0da-oWeBrHmEbLgdmE-uyrxyTnZbzeKv6qa7lq9c6rVD7jKrxGJE2sg3AqUrb5J5jlXkMAgbJvtMyZvZ9wadiH3C44CBqiaZ2Edlr15HfUpLGsU8H5xpUBbRSVxYd0V_32cWe8wSNEkIthy63_jT23W5pliw1GHLJRPWMRpv8Hn8IuxviKhat29gZ9TwFHXM-EQqORQ4ZT-A' }
  };

  const [selectedBoxId, setSelectedBoxId] = useState('burgundy');
  const [compartments, setCompartments] = useState([
    { id: 'c1', name: "Sidr Do'ani Honey (250g)", price: 140, type: "Berth 01 • Pure Nectar", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCe5BXbIZDT08mtxh_Rco5Wjd_m_RpIzdqlY_IxVdd0G2FH2IzlGPkB_6P9l2fiUFvYHAhDdN2ah6Uqj8F-KbFajiPP6oWumggL-Mfsg9gKDLkod1Ar2o3VDEDfze-IfqW71AOAKv8KwSvmuK-nxYuBAcTB-WBxOCsrHIOVKWTanu8gS5nToaow4f7R5XKNnftjNJoG_8FdvBfFq94qmKBxUsl0gpsA0E8FCTZ4zlZE5r5gjSPbvZ3Saw" },
    { id: 'c2', name: "Medjool Pistachio & Orange", price: 135, type: "Berth 02 • Dates", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxn6Pols_wtsTy3R_o4Zgv1hIT0mbCtAgxiShV3KzNI8vv8VO2cUWZfAU6hU5eOYa0MzypWb_5cLYBKTu7kvupAfMhGSNrkIVjfoYCCOkQNnAzic0WND-UqgGhWhl-pnp73nnr8pAtJPtZoPeStHF6Kx0jxc7T3fwa90RzgnAZ53j_53R1j38V-5kLVqnr6BexH6O3cWj4j-DI1gDWDj_ruqCA3m07BYNWQvxRbK1Jl80k01qn7oUSEw" },
    { id: 'c3', name: "Damascus Walnut Baklava", price: 135, type: "Berth 03 • Pastry", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAEqYR71uUnG4WifSxePXYmE49dPhuI1-WGI8tpe2gtk-QDFgub4qFDebIE8HioT33DCC6_mbQ_xIyBGexF2CxX1cy9vNaftmASFlrrvYA_jLTlL1hsQJ0MiwkWg6e_o8pRopzEdR734_BFNPBjrEUo1E8hDNwZ0Hr0kBq5qSvj-bYiBu8TRYLwILK_JeeBnaBclVrhyhVQ1l3TolFxKVHciAhHZeLrirEgKzdTCkhiFFK6taNUgIirdQ" },
    null
  ]);
  const [stationerySeal, setStationerySeal] = useState('free');
  const [recipientName, setRecipientName] = useState("H.E. Dr. Tariq Al Mansoori");
  const [message, setMessage] = useState("Wishing you abundance, robust health, and the sweet warmth of shared traditions this joyous season.");

  const removeCompartment = (index) => {
    const newComp = [...compartments];
    newComp[index] = null;
    setCompartments(newComp);
  };
  
  const addCompartment = (item) => {
    const emptyIndex = compartments.findIndex(c => c === null);
    if (emptyIndex !== -1) {
      const newComp = [...compartments];
      newComp[emptyIndex] = item;
      setCompartments(newComp);
    }
  };

  const selectedBox = boxes[selectedBoxId];
  const itemsTotal = compartments.reduce((sum, item) => sum + (item ? item.price : 0), 0);
  const sealPrice = stationerySeal === 'wax' ? 40 : 0;
  const totalPrice = selectedBox.price + itemsTotal + sealPrice;
  const numChosen = compartments.filter(c => c !== null).length;

  const handleAddToCart = () => {
    const product = {
      id: \`gift-box-\${Date.now()}\`,
      name: \`Bespoke: \${selectedBox.name}\`,
      price: totalPrice,
      category: 'Gift Box',
      imageUrl: selectedBox.img,
      description: \`Custom gift box for \${recipientName}\`
    };
    addToCart(product, 1);
    navigate('/cart');
  };`;

content = content.replace(/import React from 'react';\s*import \{ Link \} from 'react-router-dom';\s*const GiftBox = \(\) => \{/, setupCode);

// update the "Sweets (3/4)" in the stepper
content = content.replace(/Sweets \(3\/4\)/, "Sweets ({numChosen}/4)");

// update "3 of 4 Chosen"
content = content.replace(/3 \/ 4 Chosen/, "{numChosen} / 4 Chosen");

// Update add to bag button
content = content.replace(/<button className="flex-1 max-w-\[220px\] h-12 bg-burgundy-royal active:bg-burgundy-deep text-pure-white rounded-lg px-space-sm flex items-center justify-center gap-space-2xs shadow-md transition-all active:scale-\[0\.98\]" type="button">/, `<button onClick={handleAddToCart} className="flex-1 max-w-[220px] h-12 bg-burgundy-royal active:bg-burgundy-deep text-pure-white rounded-lg px-space-sm flex items-center justify-center gap-space-2xs shadow-md transition-all active:scale-[0.98]" type="button">`);

// update the static 620 to totalPrice
content = content.replace(/<span className="font-headline-md text-headline-md text-burgundy-royal leading-none">AED 620<\/span>/, `<span className="font-headline-md text-headline-md text-burgundy-royal leading-none">AED {totalPrice}</span>`);

// update stationery selector
content = content.replace(/<button className="p-space-xs rounded bg-burgundy-subtle text-left flex items-start gap-space-xs shadow-sm" type="button">/, `<button onClick={() => setStationerySeal('free')} className={\`p-space-xs rounded text-left flex items-start gap-space-xs shadow-sm \${stationerySeal === 'free' ? 'bg-burgundy-subtle' : 'bg-surface-container-low hover:bg-surface-container transition-colors'}\`} type="button">`);
content = content.replace(/<button className="p-space-xs rounded bg-surface-container-low text-left flex items-start gap-space-xs hover:bg-surface-container transition-colors" type="button">/, `<button onClick={() => setStationerySeal('wax')} className={\`p-space-xs rounded text-left flex items-start gap-space-xs shadow-sm \${stationerySeal === 'wax' ? 'bg-burgundy-subtle' : 'bg-surface-container-low hover:bg-surface-container transition-colors'}\`} type="button">`);

// Update text inputs
content = content.replace(/<input className="w-full bg-cream-alabaster px-space-sm py-2\.5 rounded font-title-editorial text-title-editorial text-charcoal-noir focus:outline-none focus:bg-pure-white shadow-sm" type="text" value="H\.E\. Dr\. Tariq Al Mansoori" \/>/, `<input className="w-full bg-cream-alabaster px-space-sm py-2.5 rounded font-title-editorial text-title-editorial text-charcoal-noir focus:outline-none focus:bg-pure-white shadow-sm" type="text" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} />`);
content = content.replace(/<textarea className="w-full bg-cream-alabaster p-space-sm rounded font-title-editorial text-title-editorial text-charcoal-noir text-\[14px\] leading-relaxed focus:outline-none focus:bg-pure-white shadow-sm resize-none" rows="3">Wishing you abundance, robust health, and the sweet warmth of shared traditions this joyous season\.<\/textarea>/, `<textarea className="w-full bg-cream-alabaster p-space-sm rounded font-title-editorial text-title-editorial text-charcoal-noir text-[14px] leading-relaxed focus:outline-none focus:bg-pure-white shadow-sm resize-none" rows="3" value={message} onChange={(e) => setMessage(e.target.value)} />`);
content = content.replace(/<span className="font-headline-sm text-headline-sm text-burgundy-royal mt-1">سعادة الدكتور طارق المنصوري<\/span>/, `<span className="font-headline-sm text-headline-sm text-burgundy-royal mt-1">{recipientName}</span>`);
content = content.replace(/"Wishing you abundance, robust health, and the sweet warmth of shared traditions this joyous season\."/, `"{message}"`);

// Add the rendering logic for the 4 slots instead of static HTML
const staticGrid = `<div className="grid grid-cols-2 gap-space-xs">
{/* Slot 1: Honey Filled */}
<div className="relative bg-charcoal-espresso/70 rounded-lg p-space-xs flex flex-col justify-between h-40 shadow-inner group">
<div className="h-20 w-full rounded overflow-hidden relative">
<img className="w-full h-full object-cover" data-alt="A luxurious hexagonal glass jar filled with dark amber Royal Sidr Do'ani honey, capped with gold foil seal." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCe5BXbIZDT08mtxh_Rco5Wjd_m_RpIzdqlY_IxVdd0G2FH2IzlGPkB_6P9l2fiUFvYHAhDdN2ah6Uqj8F-KbFajiPP6oWumggL-Mfsg9gKDLkod1Ar2o3VDEDfze-IfqW71AOAKv8KwSvmuK-nxYuBAcTB-WBxOCsrHIOVKWTanu8gS5nToaow4f7R5XKNnftjNJoG_8FdvBfFq94qmKBxUsl0gpsA0E8FCTZ4zlZE5r5gjSPbvZ3Saw" />
<button className="absolute top-1 right-1 w-5 h-5 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors" type="button">
<span className="material-symbols-outlined text-[12px]">close</span>
</button>
</div>
<div className="flex flex-col mt-1">
<span className="font-label-caps text-label-caps text-gold-radiant text-[9px] uppercase">Berth 01 • Pure Nectar</span>
<p className="font-title-editorial text-title-editorial text-pure-white text-[13px] leading-tight truncate">Sidr Do'ani Honey (250g)</p>
<span className="font-label-caps text-label-caps text-cream-alabaster/70 text-[10px]">AED 140</span>
</div>
</div>
{/* Slot 2: Medjool Filled */}
<div className="relative bg-charcoal-espresso/70 rounded-lg p-space-xs flex flex-col justify-between h-40 shadow-inner group">
<div className="h-20 w-full rounded overflow-hidden relative">
<img className="w-full h-full object-cover" data-alt="Gourmet jumbo Medjool dates split open and filled with roasted emerald pistachios, caramelized orange peel strips, and edible gold leaf flake." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxn6Pols_wtsTy3R_o4Zgv1hIT0mbCtAgxiShV3KzNI8vv8VO2cUWZfAU6hU5eOYa0MzypWb_5cLYBKTu7kvupAfMhGSNrkIVjfoYCCOkQNnAzic0WND-UqgGhWhl-pnp73nnr8pAtJPtZoPeStHF6Kx0jxc7T3fwa90RzgnAZ53j_53R1j38V-5kLVqnr6BexH6O3cWj4j-DI1gDWDj_ruqCA3m07BYNWQvxRbK1Jl80k01qn7oUSEw" />
<button className="absolute top-1 right-1 w-5 h-5 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors" type="button">
<span className="material-symbols-outlined text-[12px]">close</span>
</button>
</div>
<div className="flex flex-col mt-1">
<span className="font-label-caps text-label-caps text-gold-radiant text-[9px] uppercase">Berth 02 • Dates</span>
<p className="font-title-editorial text-title-editorial text-pure-white text-[13px] leading-tight truncate">Medjool Pistachio &amp; Orange</p>
<span className="font-label-caps text-label-caps text-cream-alabaster/70 text-[10px]">AED 135</span>
</div>
</div>
{/* Slot 3: Baklava Filled */}
<div className="relative bg-charcoal-espresso/70 rounded-lg p-space-xs flex flex-col justify-between h-40 shadow-inner group">
<div className="h-20 w-full rounded overflow-hidden relative">
<img className="w-full h-full object-cover" data-alt="Crispy diamond cut Damascus walnut and cashew baklava pastry bites drenched in clarified ghee and scented blossom syrup." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAEqYR71uUnG4WifSxePXYmE49dPhuI1-WGI8tpe2gtk-QDFgub4qFDebIE8HioT33DCC6_mbQ_xIyBGexF2CxX1cy9vNaftmASFlrrvYA_jLTlL1hsQJ0MiwkWg6e_o8pRopzEdR734_BFNPBjrEUo1E8hDNwZ0Hr0kBq5qSvj-bYiBu8TRYLwILK_JeeBnaBclVrhyhVQ1l3TolFxKVHciAhHZeLrirEgKzdTCkhiFFK6taNUgIirdQ" />
<button className="absolute top-1 right-1 w-5 h-5 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors" type="button">
<span className="material-symbols-outlined text-[12px]">close</span>
</button>
</div>
<div className="flex flex-col mt-1">
<span className="font-label-caps text-label-caps text-gold-radiant text-[9px] uppercase">Berth 03 • Pastry</span>
<p className="font-title-editorial text-title-editorial text-pure-white text-[13px] leading-tight truncate">Damascus Walnut Baklava</p>
<span className="font-label-caps text-label-caps text-cream-alabaster/70 text-[10px]">AED 135</span>
</div>
</div>
{/* Slot 4: Empty Slot for User to Tap */}
<button className="relative bg-burgundy-royal/40 hover:bg-burgundy-royal/60 rounded-lg p-space-xs flex flex-col items-center justify-center gap-1.5 text-center transition-all group" id="open-repertoire-btn" type="button">
<div className="w-9 h-9 rounded-full bg-gold-burnished/20 text-gold-radiant flex items-center justify-center group-hover:scale-110 transition-transform">
<span className="material-symbols-outlined text-[20px]">add</span>
</div>
<span className="font-label-caps text-label-caps text-gold-radiant uppercase text-[10px]">Tap To Fill Slot 4</span>
<span className="font-body-sm text-body-sm text-cream-alabaster/70 text-[10px]">Pralines, Dragees, Nougat</span>
</button>
</div>`;

const dynamicGrid = `<div className="grid grid-cols-2 gap-space-xs">
  {compartments.map((comp, i) => (
    comp ? (
      <div key={i} className="relative bg-charcoal-espresso/70 rounded-lg p-space-xs flex flex-col justify-between h-40 shadow-inner group">
        <div className="h-20 w-full rounded overflow-hidden relative">
          <img className="w-full h-full object-cover" src={comp.img} />
          <button onClick={() => removeCompartment(i)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors" type="button">
            <span className="material-symbols-outlined text-[12px]">close</span>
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

content = content.replace(staticGrid, dynamicGrid);

// Add the picker handlers
let pillCount = 0;
content = content.replace(/<button className="shrink-0 flex items-center gap-space-2xs/g, (match) => {
    pillCount++;
    if (pillCount === 1) return `<button onClick={() => addCompartment({id:'p1', name:'Ruby Saffron Pralines', price:120, type:'Confection', img:'https://lh3.googleusercontent.com/aida-public/AB6AXuC7PovihDlpz4unSJiRBuMC9F3dk_H7zgjZcnvSfARzHEFucCt72ATIOXMovaN75Bre9y5rqqurUwj_yul3SpYyovZ7uHUwQXrDEPJ6ZRIaIo49Arx1C_YX_3hBvILJJcx281mvhzgRZvQnDxI8ssy2p4Wvdz4ve9L2UxwuPVKKBXTOKoiZx7EYsY1c2OXzSkr0B0Mdvx4hssZcjXtrNczSEYatApAjgm4alo-SdOQI0tTlGgpVALzZww'})} className="shrink-0 flex items-center gap-space-2xs`;
    if (pillCount === 2) return `<button onClick={() => addCompartment({id:'p2', name:'Aleppo Rose Nougat', price:95, type:'Confection', img:'https://lh3.googleusercontent.com/aida-public/AB6AXuA7tS8HPvXjVsvbNU8kRGTnQUFIFOIOo7eeWkIBozlSv36VR9-YelMtE3BLFOJ1UHAdw3HFE6rwD_o8f67_jLIACwtdEczTruhluX0itzkt9rcapOHStN-Um91vFyBRIpJILmn7hMjDKy3HypXgcKplpuBAgeAtueB8OewSgkWPQRTkt-ejSx-HichejkavFMeJIdBOs4m6Sw0wVKv6FVRpkxON3gJ600RiIMPN6g9oYl9lT0IcV7fz_w'})} className="shrink-0 flex items-center gap-space-2xs`;
    if (pillCount === 3) return `<button onClick={() => addCompartment({id:'p3', name:'Gold-Dusted Dragées', price:85, type:'Confection', img:'https://lh3.googleusercontent.com/aida-public/AB6AXuCb1-zfPnFFFYVgmiImO0-u03rSf9RdmOEeioPifzoCt1cwYmI13-bLXOQrNlMrTroQKJGvKTjwHbMbg--KuS3ZljqjbT0imBZQCpZD0UO_DU20k4TISexzF8zyIMlmUZYaCJ9nFaaiQd8qIq2AEgZFxFo-OrhmncGlKYHXsb5z8LlxmiLikVuBcOwHQVXpKj5sv5IiaosqXSd1icSIslwtQhXk65qQRA-R2pgybpktUb9zXwphnZWl-g'})} className="shrink-0 flex items-center gap-space-2xs`;
    return match;
});

// Update box selection handlers
content = content.replace(/<article className="snap-center shrink-0 w-\[270px\] bg-surface-container-lowest rounded-xl p-space-sm shadow-md flex flex-col gap-space-xs relative">/, `<article onClick={() => setSelectedBoxId('burgundy')} className={\`snap-center shrink-0 w-[270px] bg-surface-container-lowest rounded-xl p-space-sm shadow-md flex flex-col gap-space-xs relative cursor-pointer \${selectedBoxId === 'burgundy' ? 'ring-2 ring-burgundy-royal' : 'opacity-85 hover:opacity-100'}\`}>`);

content = content.replace(/<article className="snap-center shrink-0 w-\[270px\] bg-surface-container-lowest rounded-xl p-space-sm shadow-sm flex flex-col gap-space-xs opacity-85 hover:opacity-100 transition-opacity">/g, (match, offset) => {
    // There are two of these. First one is emerald, second is heritage
    if (offset < 10000) { // arbitrary bound, there are 2
      return `<article onClick={() => setSelectedBoxId(selectedBoxId === 'emerald' ? 'emerald' : 'emerald')} className={\`snap-center shrink-0 w-[270px] bg-surface-container-lowest rounded-xl p-space-sm shadow-sm flex flex-col gap-space-xs transition-opacity cursor-pointer \${selectedBoxId === 'emerald' ? 'ring-2 ring-burgundy-royal opacity-100' : 'opacity-85 hover:opacity-100'}\`}>`;
    }
    return match;
});

content = content.replace(/Imperial Emerald Coffret<\/h3>[\s\S]*?<article className="snap-center shrink-0 w-\[270px\] bg-surface-container-lowest rounded-xl p-space-sm shadow-sm flex flex-col gap-space-xs opacity-85 hover:opacity-100 transition-opacity">/, `Imperial Emerald Coffret</h3>\n<p className="font-body-sm text-body-sm text-charcoal-muted mt-0.5">Forest green textured paperboard with brass latch closure and silk lining.</p>\n<div className="flex items-center justify-between mt-space-xs pt-space-2xs px-space-xs py-1">\n<span className="font-label-caps text-label-caps text-charcoal-muted uppercase">+ AED 45 upgrade</span>\n<span className="font-headline-sm text-headline-sm text-charcoal-noir">AED 255</span>\n</div>\n</div>\n</article>\n{/* Option 3 */}\n<article onClick={() => setSelectedBoxId('heritage')} className={\`snap-center shrink-0 w-[270px] bg-surface-container-lowest rounded-xl p-space-sm shadow-sm flex flex-col gap-space-xs transition-opacity cursor-pointer \${selectedBoxId === 'heritage' ? 'ring-2 ring-burgundy-royal opacity-100' : 'opacity-85 hover:opacity-100'}\`}>`);


// Update the bottom breakdown list
const summaryStatic = `<div className="pt-space-xs mt-space-2xs flex flex-col gap-1 text-[12px] text-charcoal-muted font-body-sm">
<div className="flex justify-between">
<span className="">The Royal Burgundy Coffret (4-Berth)</span>
<span className="text-charcoal-noir font-medium">AED 210</span>
</div>
<div className="flex justify-between">
<span className="">Royal Do'ani Sidr Honey (250g)</span>
<span className="text-charcoal-noir font-medium">AED 140</span>
</div>
<div className="flex justify-between">
<span className="">Medjool Dates (Pistachio &amp; Orange)</span>
<span className="text-charcoal-noir font-medium">AED 135</span>
</div>
<div className="flex justify-between">
<span className="">Damascus Walnut Baklava Bites</span>
<span className="text-charcoal-noir font-medium">AED 135</span>
</div>
<div className="flex justify-between">
<span className="">Gold Calligraphy Stationery &amp; Ribbon</span>
<span className="text-burgundy-royal font-semibold uppercase">Complimentary</span>
</div>
</div>`;

const summaryDynamic = `<div className="pt-space-xs mt-space-2xs flex flex-col gap-1 text-[12px] text-charcoal-muted font-body-sm">
<div className="flex justify-between">
<span className="">{selectedBox.name}</span>
<span className="text-charcoal-noir font-medium">AED {selectedBox.price}</span>
</div>
{compartments.map((comp, i) => comp ? (
<div key={i} className="flex justify-between">
<span className="">{comp.name}</span>
<span className="text-charcoal-noir font-medium">AED {comp.price}</span>
</div>
) : null)}
<div className="flex justify-between">
<span className="">Calligraphy Stationery</span>
<span className="text-charcoal-noir font-medium">{stationerySeal === 'wax' ? 'AED 40' : 'Complimentary'}</span>
</div>
</div>`;

content = content.replace(summaryStatic, summaryDynamic);

// Remove the static checkmark on the first box
content = content.replace(/<div className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center shadow-sm">\s*<span className="material-symbols-outlined text-\[16px\]">check<\/span>\s*<\/div>/, `{selectedBoxId === 'burgundy' && <div className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center shadow-sm"><span className="material-symbols-outlined text-[16px]">check</span></div>}`);

fs.writeFileSync('src/pages/customer/GiftBox.jsx', content);
console.log('GiftBox updated successfully');
