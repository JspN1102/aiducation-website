// Exports are made locally from the same synthetic, filtered rows as the dashboard.
// No reports, pupil names or generated files are sent to external services.
import JSZip from './ease-teacher-zip.mjs';

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns = 'http://schemas.openxmlformats.org/';
const officeRel = ns+'officeDocument/2006/relationships';
const mime = 'application/vnd.openxmlformats-officedocument.';
const escapeText = value => String(value ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'')
 .replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));
function relation(...links) {
 return xml+'<Relationships xmlns="'+ns+'package/2006/relationships">'+
   links.map(([type,path],i)=>`<Relationship Id="rId${i+1}" Type="${officeRel}/${type}" Target="${path}"/>`).join('')+'</Relationships>';
}
function init(parts) {
 const zip=new JSZip();
 zip.file('[Content_Types].xml',xml+
   `<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>`+
   parts.map(([name,type])=>`<Override PartName="/${name}" ContentType="${mime}${type}+xml"/>`).join('')+'</Types>');
 zip.file('_rels/.rels',relation(['officeDocument',parts[0][0]]));
 return zip;
}

function report({scope,paragraphs}) {
 const zip=init([['word/document.xml','wordprocessingml.document.main']]);
 function para(text,size,colour,before=0,bold=false) {
  return `<w:p><w:pPr>${bold?'<w:keepNext/>':''}<w:spacing w:before="${before}" w:after="105" w:line="355" w:lineRule="auto"/></w:pPr>
    <w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft JhengHei"/>${bold?'<w:b/>':''}<w:color w:val="${colour}"/><w:sz w:val="${size}"/></w:rPr>
    <w:t xml:space="preserve">${escapeText(text)}</w:t></w:r></w:p>`;
 }
 const body=[
  para('AIDUCATION     /     普通話學習平台     ·     模擬數據',20,'256961',0,true),
  para('班級教研報告',38,'1B3E39',95,true),
  para(scope,23,'486762'),
  ...paragraphs.flatMap(([title,lines])=>[para(title,26,'12685E',175,true),...lines.map(line=>para(line,22,'273F3C'))]),
  para('本報告僅供示範。所用姓名及學習紀錄均屬虛構。',18,'57726D',230)
 ];
 zip.file('word/document.xml',xml+`<w:document xmlns:w="${ns}wordprocessingml/2006/main"><w:body>`+
   body.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1140" w:bottom="1080" w:left="1140" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>');
 return zip;
}

function spreadsheet({scope,pupils}) {
 const main=ns+'spreadsheetml/2006/main';
 const zip=init([
  ['xl/workbook.xml','spreadsheetml.sheet.main'],
  ['xl/worksheets/sheet1.xml','spreadsheetml.worksheet'],
  ['xl/styles.xml','spreadsheetml.styles']
 ]);
 zip.file('xl/workbook.xml',xml+`<workbook xmlns="${main}" xmlns:r="${officeRel}"><sheets><sheet name="模擬學生明細" sheetId="1" r:id="rId1"/></sheets></workbook>`);
 zip.file('xl/_rels/workbook.xml.rels',relation(['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']));
 const formats=[[0,0,0],[1,2,0],[2,3,0],[0,0,164],[0,4,0],[0,4,164]];
 zip.file('xl/styles.xml',xml+`<styleSheet xmlns="${main}">
  <numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>
  <fonts count="3">
   <font><sz val="11"/><color rgb="FF244540"/><name val="Microsoft JhengHei"/></font>
   <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Microsoft JhengHei"/></font>
   <font><b/><sz val="11"/><color rgb="FF14564C"/><name val="Microsoft JhengHei"/></font>
  </fonts>
  <fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
    ${['1C645A','D8EDE3','F1F8F6'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="${formats.length}">${formats.map(([font,fill,format])=>
    `<xf numFmtId="${format}" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>`).join('')}</cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
 function cell(value,i,n) {
  const style=n<=2?n:n%2===0?i===4?5:4:i===4?3:0;
  const start=`<c r="${'ABCDEFGH'[i]}${n}" s="${style}"`;
  if(value==null)return start+'/>';
  if(Number.isFinite(value))return start+`><v>${value}</v></c>`;
  return start+` t="inlineStr"><is><t xml:space="preserve">${escapeText(value)}</t></is></c>`;
 }
 const table=[
  ['模擬數據　｜　'+scope],
  ['年級','班別','學號','學生姓名','朗讀平均分','朗讀句數','作答題數','學習狀態'],
  ...pupils
 ];
 const widths=[10,10,10,18,17,15,15,21];
 zip.file('xl/worksheets/sheet1.xml',xml+`<worksheet xmlns="${main}">
  <dimension ref="A1:H${table.length}"/>
  <sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <sheetFormatPr defaultRowHeight="21"/>
  <cols>${widths.map((width,i)=>`<col min="${i+1}" max="${i+1}" width="${width}" customWidth="1"/>`).join('')}</cols>
  <sheetData>${table.map((row,i)=>`<row r="${i+1}" ht="${i===0?34:i===1?27:21}" customHeight="1">${row.map((value,col)=>cell(value,col,i+1)).join('')}</row>`).join('')}</sheetData>
  <autoFilter ref="A2:H${table.length}"/>
  <mergeCells count="1"><mergeCell ref="A1:H1"/></mergeCells>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`);
 return zip;
}

export async function makeFile(kind,data) {
 if(!['docx','xlsx'].includes(kind))throw new TypeError('Unknown export format');
 const zip=kind==='xlsx'?spreadsheet(data):report(data);
 const mimeType=mime+(kind==='xlsx'?'spreadsheetml.sheet':'wordprocessingml.document');
 return zip.generateAsync({type:'blob',mimeType,compression:'DEFLATE'});
}
