import {defineConfig} from 'vite'
export default defineConfig({assetsInclude:['**/*.glb'],build:{lib:{entry:'main.ts',name:'Offgrid',formats:['iife'],fileName:()=> 'game.js'}}})
