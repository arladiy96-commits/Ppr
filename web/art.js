const outlines=[
  // Bucket elevator head, trunk, access platform and boot in three-quarter view.
  '<path d="M47 170V47l15-8 14 7v122l-15 8z M61 176V53l15-7 M47 47l14 6 M43 47V32q0-14 13-20l15-7q12-4 20 10l4 11v17l-18 9 M43 32l19 8 31-14 M62 40v12 M69 35q-2-17 15-25 M44 141l-17-12v-12l20 10 M27 117l10-5 10 7 M74 46l18 7 15-7v-9l-16 7-15-6 M78 49v-9m9 12v-9m12 6v-9 M45 166l-8 4v7l27 11 25-12v-6l-14-5 M38 171l25 11 25-12 M63 182v6 M51 58v108m4-107v108"/>'+Array.from({length:15},(_,i)=>'<path d="M51 '+(62+7*i)+'l4 2"/>').join(''),
  '<path d="M13 99l20-36 70-17 20 25-5 52-71 23-33-14z M13 99l34 16 76-44 M47 115v31 M33 63l32 16 38-33 M65 79l-18 36 M20 126v17l9 4v-14m66-3v11l8-3v-11 M28 91l17 8 10-18-18-9z M61 99l47-13 M60 105l46-13 M61 116l45-13"/><ellipse cx="105" cy="111" rx="7" ry="10"/>',
  '<path d="M16 65l68-18 35 17-68 19z M16 65v63l35 17 68-20V64 M51 83v62 M24 132v12l8 4v-12m70-8v12l8-3v-12 M31 60V46l8-2 9 5v7m20-5V37l9-2 9 5v7"/>'+Array.from({length:7},(_,i)=>'<path d="M19 '+(75+i*7)+'l32 15 65-18"/>').join(''),
  '<path d="M10 100l78-40 27 11-78 40z M10 100v15l27 12 78-41V71 M37 111v16 M20 119v20l7 3v-19m70-30v19l7-4V90 M75 66V50l17-8 17 8v14 M75 50l17 8 17-8 M92 58v13 M8 107l-5 2v8l9 4 8-5 M43 109l10 5m2-12l10 5m2-12l10 5"/>'
];
export function plate(index){
 const drawing=outlines[index];
 return drawing?'<svg class="plate" viewBox="0 0 135 195" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.05">'+drawing+'</g></svg>':'';
}
