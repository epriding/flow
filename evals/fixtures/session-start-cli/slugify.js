const text = process.argv[2] || '';
console.log(text.trim().toLowerCase().replace(/ /g, '-'));
