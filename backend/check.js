import bcrypt from 'bcryptjs';

const hash1 = "$2b$10$rNhdU7TcR1.Ty2fEY8NVk.uYEBgzxijZOdEj2TS1fAlW1ZQPlV.ea";
const hash2 = "$2b$10$6r9smm/jOoKwxw5c/PIcJe6gHYVXXcfUNDK.iCDrGsD0Vc/kvtw/G";

console.log(await bcrypt.compare("Asdf@121", hash1)); // true
console.log(await bcrypt.compare("Asdf@121", hash2)); // true
