const QRCode = require('qrcode');
const url = 'exp://wlchehg-anonymous-8084.exp.direct';
QRCode.toString(url, {type: 'terminal', small: true}, function(err, code) {
  if (err) { console.error(err); return; }
  console.log('\nExpo Go URL: ' + url + '\n');
  console.log(code);
});
