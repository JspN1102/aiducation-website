// An original, responsive SVG landscape drawn for the EASE login screen.
// It uses local vector paths and gradients only, so it remains crisp offline.
export const easeLoginScene = `
<svg class="ease-scene-art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id="ease-sky" x2="0" y2="1"><stop stop-color="#b6d4d2"/><stop offset=".43" stop-color="#eee8d0"/><stop offset="1" stop-color="#c8d6bd"/></linearGradient>
  <radialGradient id="ease-sun"><stop stop-color="#fff8d5" stop-opacity=".97"/><stop offset=".36" stop-color="#f7e5ab" stop-opacity=".61"/><stop offset="1" stop-color="#fff0c1" stop-opacity="0"/></radialGradient>
  <linearGradient id="ease-far" x2="0" y2="1"><stop stop-color="#849f9b"/><stop offset="1" stop-color="#c8d2bb"/></linearGradient>
  <linearGradient id="ease-middle" x2=".18" y2="1"><stop stop-color="#527b70"/><stop offset="1" stop-color="#a7ba9a"/></linearGradient>
  <linearGradient id="ease-near" x2=".28" y2="1"><stop stop-color="#294e47"/><stop offset="1" stop-color="#638269"/></linearGradient>
  <linearGradient id="ease-water" x2="0" y2="1"><stop stop-color="#b9cdb8"/><stop offset=".37" stop-color="#9abbb1"/><stop offset="1" stop-color="#3e7770"/></linearGradient>
  <linearGradient id="ease-glint" x2="1"><stop stop-color="#e7d7a0" stop-opacity="0"/><stop offset=".48" stop-color="#fff2c7" stop-opacity=".8"/><stop offset="1" stop-color="#e7d7a0" stop-opacity="0"/></linearGradient>
  <linearGradient id="ease-gold" x2="0" y2="1"><stop stop-color="#f4e6b3"/><stop offset="1" stop-color="#cbab67"/></linearGradient>
  <filter id="ease-soft"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="ease-haze"><feGaussianBlur stdDeviation="34"/></filter>
 </defs>
 <path fill="url(#ease-sky)" d="M0 0h1600v1000H0z"/>
 <circle cx="1155" cy="208" r="294" fill="url(#ease-sun)"/>
 <circle cx="1155" cy="208" r="73" fill="#f8edce" fill-opacity=".72"/>
 <path d="M1038 208h234M1155 91v234m-82-82h164m-140-58 116 116m0-116-116 116" stroke="#f8edce" stroke-opacity=".19" stroke-width="2"/>
 <g class="ease-cloud ease-cloud-a" fill="#fff8e6" fill-opacity=".38">
  <path d="M202 249c-47-22-28-75 13-83 17-48 79-42 94-12 38-29 91-3 86 36 53 8 54 56 22 70-47 20-171 21-215-11Z"/>
 </g>
 <g class="ease-cloud ease-cloud-b" fill="#f9f3e1" fill-opacity=".48">
  <path d="M1321 329c-35-15-21-55 10-60 13-36 59-32 70-9 29-21 67-2 63 27 39 6 39 40 16 51-34 15-126 15-159-9Z"/>
 </g>
 <path d="M0 527 93 430l61 39 123-158 111 127 126-181 105 161 136-241 149 218 92-113 131 133 112-164 121 151 120-118 124 159v180H0Z" fill="url(#ease-far)"/>
 <path d="m274 313 114 125-93-48-73 21Zm333-94 137 197-115-97-75 36Zm374 48 121 127-106-70-69 30Zm365-8 113 139-107-74-54 22Z" fill="#e8e6d1" fill-opacity=".65"/>
 <path d="M0 621 155 450l139 94 152-160 134 157 161-139 155 154 175-175 134 170 156-121 239 157v153H0Z" fill="url(#ease-middle)"/>
 <path d="m138 470 157 75-119-17-84 31Zm313-85 131 156-99-73-91 34Zm289 20 156 151-117-78-88 24Zm464-61 134 170-95-79-82 26Zm276 41 122 114-94-49-80 22Z" fill="#d5dec3" fill-opacity=".48"/>
 <path d="M0 657c161-56 288-40 414 5 111-80 230-112 335-52 106-52 194-58 290-4 103-70 236-70 334-7 82-36 154-24 227 7v394H0Z" fill="url(#ease-water)"/>
 <path class="ease-waterline ease-waterline-a" d="M142 729c193-58 344 24 515 4s303-78 467-28 295 30 401-9" fill="none" stroke="url(#ease-glint)" stroke-width="5" stroke-linecap="round"/>
 <path class="ease-waterline ease-waterline-b" d="M-55 823c191-27 354 18 523 13s318-40 494-15 313 18 519-11" fill="none" stroke="url(#ease-glint)" stroke-width="3" stroke-linecap="round"/>
 <path d="M224 757c233-44 332 27 550-3s383-41 580-5" fill="none" stroke="#e9e2bc" stroke-opacity=".48" stroke-width="2"/>
 <path d="M410 887c184-24 292 14 409 0s231-24 357-5" fill="none" stroke="#d8dfbf" stroke-opacity=".54" stroke-width="2"/>
 <g class="ease-cloud ease-cloud-low" fill="#f9f3e1" fill-opacity=".37" filter="url(#ease-soft)">
  <path d="M-70 589c90-77 153 29 258-5s173-40 252 12-44 73-117 62-109 12-183 0-152 26-210-4Zm1045 19c102-56 147 10 229-2s172-50 242 9-74 72-142 57-128 20-196-1-106-4-163-63Z"/>
 </g>
 <path d="M0 941c168-68 295-74 446-36 93-40 166-34 245 18 101-52 185-60 278-9 137-74 254-59 353 6 107-35 186-37 278 0v80H0Z" fill="url(#ease-near)"/>
 <path d="M0 987c163-70 264-76 390-41m801 44c132-55 267-57 409-6" fill="none" stroke="url(#ease-gold)" stroke-opacity=".63" stroke-width="3"/>
 <g fill="none" stroke="#31594f" stroke-linecap="round" stroke-linejoin="round" opacity=".63">
  <path d="M117 1008V527m0 55c-48-17-63-48-76-77m75 114c39-17 58-42 74-70m-73 120c-45-15-69-43-88-76m86 128c38-13 65-36 84-64m-81 125c-42-15-68-39-87-71m93 132c37-12 55-33 76-62" stroke-width="5"/>
  <path d="M1479 1008V493m0 64c-38-16-51-39-63-66m63 102c31-14 46-33 58-53m-58 101c-36-13-54-33-68-61m68 103c30-10 49-28 63-49m-63 99c-36-12-52-30-69-56" stroke-width="4"/>
 </g>
 <g fill="#456e5b" opacity=".77">
  <path d="M119 632C60 619 42 582 42 552c48 10 67 36 77 80Zm0 18c50-14 71-40 83-69-52 11-72 37-83 69Zm-1 71c-47-11-73-42-87-76 51 10 75 42 87 76Zm0 13c51-15 74-39 90-71-52 12-76 37-90 71Zm1362-171c-39-14-53-37-64-64 37 9 55 31 64 64Zm0 20c38-10 52-28 66-51-41 7-57 28-66 51Zm0 65c-41-10-58-31-72-57 44 7 61 29 72 57Z"/>
 </g>
 <g fill="#d4b76c" opacity=".72">
  <circle cx="277" cy="391" r="2.4"/><circle cx="849" cy="354" r="2"/><circle cx="1370" cy="425" r="2.5"/><circle cx="1006" cy="535" r="2"/>
  <path d="m333 479 2.2 4.8 4.8 2.2-4.8 2.2-2.2 4.8-2.2-4.8-4.8-2.2 4.8-2.2Zm1050-76 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>
 </g>
 <g class="ease-cranes" fill="none" stroke="#315850" stroke-width="3" stroke-linecap="round" opacity=".62">
  <path d="M741 254q12-12 24 0 12-12 24 0m38-48q9-9 18 0 9-9 18 0m-85 91q7-7 14 0 7-7 14 0"/>
 </g>
 <path class="ease-waterline ease-waterline-c" d="M509 677c81-21 125-17 185 0m301-4c61-19 104-20 159-8" fill="none" stroke="#f7e8bd" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/>
</svg>`;
