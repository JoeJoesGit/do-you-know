const ocean=document.createElement('div')
ocean.id='ocean'
ocean.innerHTML=[0,1].map(i=>`<svg class="swim" style="animation-delay:-${i?5:4}s" viewBox="0 0 130 80"><g fill="#ff9424" stroke="#37243a" stroke-width="4"><path d="M70 28Q55 -5 35 22L41 42M40 40Q-5 0 8 40Q-4 80 40 40M48 50Q51 90 79 55"/><path d="M25 40Q59 -17 121 39Q79 97 25 40Z"/><path d="M45 21Q39 42 49 59L60 64Q49 39 58 16ZM81 15Q69 42 85 64L96 59Q80 42 93 20Z" fill="white"/><circle fill="#26183b" cx="103" cy="36" r="4"/></g></svg>`).join('')+
Array.from({length:24},(_,i)=>`<i class="bubble" style="left:${i*37%100}%;width:${8+i}px;height:${8+i}px;animation-delay:-${i*.53}s"></i>`).join('')+
`<svg class="reef" viewBox="0 0 1000 180" preserveAspectRatio="none"><path fill="#0b4771" d="M0 94Q200 130 450 155T1000 80V180H0"/>${Array.from({length:25},(_,i)=>`<path transform="translate(${i*42} 180) scale(${.32+Math.abs(i-12)*.07})" fill="none" stroke="${['#097f89','#ec6375','#11628a','#37b4a9','#913f95'][i%5]}" stroke-width="12" stroke-linecap="round" d="M0 0Q12 -58 0 -${70+i*17%68}M4 -40Q-22 -44 -18 -81M6 -56Q23 -64 20 -88"/>`).join('')}<path fill="#051738" d="M0 124Q480 215 1000 124V180H0"/></svg>`
document.body.append(ocean)
const star='<path fill="url(#gold)" d="M50 4 64 33 96 38 73 61 79 94 50 78 21 94 27 61 4 38 36 33Z"/><path stroke="#fff7b3" d="M21 44 41 41 50 22"/>'
const mic='<g transform="rotate(36 50 50)"><path fill="#483785" d="M35 39H65L59 94H41Z"/><path stroke="#ab9ae9" d="M44 58 47 85"/><circle fill="#b2c7f7" cx="50" cy="30" r="26"/><path stroke="#7484bd" stroke-width="2" d="M26 18H74M33 10H67M27 39H73M34 46H66M39 8V50M50 5V53M61 8V50"/><path stroke="white" d="M32 20Q37 11 46 11"/><rect x="22" y="24" width="56" height="10" rx="5" fill="url(#gold)"/></g>'
const icons={
star,mic,
movie:'<rect x="9" y="30" width="82" height="62" rx="8" fill="#33245f"/><path fill="white" d="M9 31H91V46H9Z"/><path fill="#312454" d="M13 31H28L38 46H23ZM40 31H55L65 46H50ZM67 31H82L91 46H77Z"/><g transform="rotate(-12 9 30)"><rect x="9" y="14" width="82" height="16" rx="3" fill="white"/><path fill="#322454" d="M14 29 24 15H39L29 29ZM42 29 52 15H67L57 29ZM70 29 80 15H90L85 29Z"/></g><path fill="url(#gold)" stroke="#ffe274" d="M41 57V80L63 68Z"/>',
quote:'<path fill="#ffb123" d="M46 37Q94 26 94 59Q95 76 80 79L83 95 62 82Q28 84 29 58Z"/><path fill="#fffbea" d="M45 8Q86 8 86 38T41 68L17 84 21 65Q5 58 5 37T45 8Z"/><path stroke="none" fill="#6f2cbd" d="M25 49Q22 28 40 24V31Q33 34 34 38H41V49ZM49 49Q46 28 64 24V31Q57 34 58 38H65V49Z"/>',
trophy:'<path stroke="#ffcf41" stroke-width="9" d="M30 21H7Q7 55 36 54M70 21H93Q93 55 64 54"/><path fill="url(#gold)" d="M20 11H80Q79 55 56 63V76L73 81V87H27V81L44 76V63Q21 55 20 11Z"/><path stroke="#fffac8" stroke-width="6" d="M30 21Q31 38 38 45"/><rect fill="#512763" x="20" y="82" width="60" height="13" rx="4"/><path stroke="#ffce44" d="M36 89H64"/><g transform="translate(37 23) scale(.32)">'+star+'</g>',
dice:'<path fill="#ffc8c8" d="M7 23 52 4 94 25 91 76 50 97 8 76Z"/><path fill="#fff9e6" d="M7 23 52 4 94 25 50 46Z"/><path fill="#fff1d8" d="M7 23 50 46V97L8 76Z"/><g fill="#4e236a" stroke="none"><ellipse cx="50" cy="24" rx="9" ry="6"/><circle cx="20" cy="44" r="6"/><circle cx="38" cy="76" r="6"/><circle cx="62" cy="54" r="6"/><circle cx="81" cy="45" r="6"/><circle cx="62" cy="76" r="6"/><circle cx="81" cy="67" r="6"/></g>',
scene:'<path fill="#ffa445" d="M6 30Q24 30 24 11H93V70Q74 70 74 89H6Z"/><path fill="#fff0a5" d="M6 30Q24 30 24 11H93V23Q79 23 79 35T93 47V70Q74 70 74 89H6V77Q20 77 20 64T6 51Z"/><path stroke-dasharray="4 7" d="M67 16V85"/><g transform="translate(15 25) scale(.51)">'+star+'</g>',
settings:'<path fill="white" d="M39 5H61L64 18 75 23 87 19 97 39 86 48 85 56 95 67 83 85 70 79 61 84 58 96H36L34 83 24 78 12 82 3 62 14 54 14 44 5 35 16 17 29 22 37 17Z"/><circle cx="50" cy="50" r="17" fill="#42207b"/>'
}
const icon=k=>`<svg aria-hidden="true" viewBox="-6 -5 112 112" fill="none" stroke="#321643" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${icons[k]}</svg>`
const host=`<svg class="host" aria-hidden="true" viewBox="0 0 250 235" stroke="#361347" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M67 153Q32 171 31 121M169 151Q209 176 213 104" stroke-width="11"/>
<g transform="translate(79 17) scale(-.95 .95)">${mic}</g>
<path fill="white" d="M14 114Q11 99 30 102L43 106Q54 116 43 126Q47 143 24 138Q6 132 14 114ZM202 114Q174 89 186 82Q193 77 202 91L197 60Q200 47 210 56L216 78L224 53Q236 45 236 62L231 85Q249 79 243 96Q233 118 216 118Z"/>
<path fill="#f64446" d="M51 84H186L166 201Q117 218 72 201Z"/>
<path fill="#fff4d6" stroke="none" d="M67 90H87L99 205L83 201ZM106 90H130L126 206H112ZM150 90H172L155 202L140 206Z"/>
<path fill="#ffda61" d="M47 86Q26 69 45 53Q38 27 65 32Q74 7 96 24Q113 -3 134 21Q165 8 165 36Q190 29 186 54Q213 70 183 91Z"/>
<path fill="#fff4bf" d="M46 85Q19 64 55 53Q61 34 84 48Q76 15 109 23Q121 1 137 29Q166 19 160 50Q191 40 191 70Q208 86 181 95Z"/>
<path stroke="#e2a53e" d="M64 66Q68 47 91 61Q102 43 117 58M128 44Q132 33 146 40M150 69Q155 56 170 65"/>
<rect x="42" y="82" width="150" height="17" rx="8" fill="#ff514e"/>
<g fill="#351739"><ellipse cx="92" cy="127" rx="9" ry="14"/><ellipse cx="143" cy="127" rx="9" ry="14"/><path d="M99 145Q117 151 137 144Q126 177 106 160Z"/></g>
<path stroke="white" stroke-width="6" d="M91 121h1M142 121h1"/><path stroke="#ff8990" d="M111 157Q117 153 123 157"/>
<path fill="#48dcff" d="M119 186Q64 146 86 214L118 199Q175 236 151 171Z"/><circle cx="118" cy="192" r="12" fill="#14b8ff"/>
<g transform="translate(186 5) scale(.31)">${star}</g></svg>`
for(let i=0;i<58;i++){
 const el=document.createElement('span')
 el.className='spark';el.textContent=['✦','•','★','·'][i%4]
 el.style.cssText=`left:${i*37%98}%;top:${i*57%99}%;font-size:${11+i%18}px;opacity:${i%5*.16+.25}`
 document.body.append(el)
}
