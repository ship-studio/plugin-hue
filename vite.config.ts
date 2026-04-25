import { defineConfig } from 'vite';

const reactDataUrl = `data:text/javascript,export default window.__SHIPSTUDIO_REACT__;export const useState=window.__SHIPSTUDIO_REACT__.useState;export const useEffect=window.__SHIPSTUDIO_REACT__.useEffect;export const useCallback=window.__SHIPSTUDIO_REACT__.useCallback;export const useMemo=window.__SHIPSTUDIO_REACT__.useMemo;export const useRef=window.__SHIPSTUDIO_REACT__.useRef;export const useContext=window.__SHIPSTUDIO_REACT__.useContext;export const createElement=window.__SHIPSTUDIO_REACT__.createElement;export const Fragment=window.__SHIPSTUDIO_REACT__.Fragment;`;

// jsx/jsxs from react/jsx-runtime use the signature (type, props, key) where children
// live inside props. React.createElement uses (type, props, ...children) — its 3rd+ args
// override props.children. Naively aliasing jsx → createElement means a `key={i}` ends up
// rendered as the element's text content. The shim below extracts key into props and calls
// createElement with NO positional children, so React falls back to props.children.
const jsxRuntimeDataUrl = `data:text/javascript,const __R=window.__SHIPSTUDIO_REACT__;const __jsx=(t,p,k)=>__R.createElement(t,k===void 0?p:Object.assign({},p,{key:k}));export const jsx=__jsx;export const jsxs=__jsx;export const Fragment=__R.Fragment;`;

const reactDomDataUrl = `data:text/javascript,export default window.__SHIPSTUDIO_REACT_DOM__`;

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.tsx',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        paths: {
          'react': reactDataUrl,
          'react-dom': reactDomDataUrl,
          'react/jsx-runtime': jsxRuntimeDataUrl,
        },
      },
    },
    minify: false,
    outDir: 'dist',
    emptyOutDir: true,
  },
});
