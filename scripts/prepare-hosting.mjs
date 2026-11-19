import {cp,mkdir} from 'node:fs/promises';
const source=new URL('../meta/',import.meta.url),target=new URL('../hosting/public/meta/',import.meta.url);
await mkdir(target,{recursive:true});await cp(source,target,{recursive:true});
console.log('Jeu synchronisé vers hosting/public/meta.');
