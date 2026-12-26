(function () {
"use strict";
const codePoints = value => Array.from(value, char => "U+" + char.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"));
const hasLoneSurrogate = value => Array.from(value).some(char => {
  const cp = char.codePointAt(0);
  return cp >= 0xD800 && cp <= 0xDFFF;
});
function inspectText(value) {
  const points = codePoints(value);
  const bytes = Array.from(new TextEncoder().encode(value));
  const graphemes = typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter(undefined, {granularity:"grapheme"}).segment(value)).length : null;
  return {
    units: value.length, points, bytes, graphemes,
    nfc: codePoints(value.normalize("NFC")),
    nfkc: codePoints(value.normalize("NFKC")),
    hasLoneSurrogate: hasLoneSurrogate(value)
  };
}
if (typeof module === "object" && module.exports) module.exports = {inspectText, codePoints, hasLoneSurrogate};
if (typeof document === "undefined") return;
const input = document.getElementById("inspector-input");
if (!input) return;
const display = (id, value) => { document.getElementById(id).textContent = value; };
const show = list => list.length ? list.join(" ") : "(empty)";
const samples = {accent:"e\u0301", math:"\u{1D400}", emoji:"\u{1F469}\u200D\u{1F4BB}", space:"a\u200Bb"};
function render() {
  const data = inspectText(input.value);
  display("insp-units", data.units);
  display("insp-points", data.points.length);
  display("insp-bytes", data.bytes.length);
  display("insp-graphemes", data.graphemes === null ? "Unavailable" : data.graphemes);
  display("insp-codepoints", show(data.points));
  display("insp-hex", show(data.bytes.map(byte => byte.toString(16).toUpperCase().padStart(2,"0"))));
  display("insp-nfc", show(data.nfc));
  display("insp-nfkc", show(data.nfkc));
  display("insp-notice", data.hasLoneSurrogate ? "Input contains an unpaired UTF-16 surrogate. TextEncoder replaces it with U+FFFD for UTF-8 encoding; the original code units are not silently changed." : "");
}
input.addEventListener("input", render);
document.querySelectorAll("#inspector [data-sample]").forEach(button => button.addEventListener("click", () => {
  input.value = samples[button.dataset.sample];
  render();
  input.focus();
}));
render();
})();