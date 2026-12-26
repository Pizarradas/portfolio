// Los dibujos de las piezas de un tablero: dibujo técnico, a línea, en una caja de
// 32 × 32. Cada uno es una lista de trazos, del fondo al frente: [clase, d].
//
//   ''      papel blanco y contorno       'line'   solo contorno
//   'solid' relleno de acento             'accent' solo trazo, de acento
//   'cut'   trazo claro sobre un relleno  'dashed' lo que no está
//
// Un dibujo dice qué es la cosa. Si hay que explicarlo, sobra.
const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0Z`;

export const ARTS = {
  // Quién
  person: [['', 'M4 29c0-7 5-10.5 12-10.5s12 3.5 12 10.5Z'], ['solid', circle(16, 10, 6)]],
  agent: [['', 'M3 5H29V27H3Z'], ['line', 'M3 11H29'], ['accent', 'M8 15.5l4 3.5l-4 3.5M15 23H22'], ['line', 'M6 8h.01M9 8h.01M12 8h.01']],
  // Qué
  file: [['', 'M7 3H19L25 9V29H7Z'], ['line', 'M19 3V9H25'], ['accent', 'M11 15H21M11 19H21M11 23H17']],
  guide: [['', 'M16 8C12 5 7 5 3 6V25C7 24 12 24 16 27C20 24 25 24 29 25V6C25 5 20 5 16 8Z'], ['line', 'M16 8V27'], ['accent', 'M7 12c2-.4 4 0 6 1M7 17c2-.4 4 0 6 1M19 13c2-1 4-1.4 6-1M19 18c2-1 4-1.4 6-1']],
  components: [['solid', 'M3 5H15V14H3Z'], ['', 'M18 5H29V14H18Z'], ['', 'M3 18H14V27H3Z'], ['', 'M21.5 18H25a4.5 4.5 0 0 1 0 9H21.5a4.5 4.5 0 0 1 0-9Z'], ['solid', circle(25, 22.5, 2.5)], ['accent', 'M21 9.5H26M6 22.5H11'], ['cut', 'M6 9.5H12']],
  layers: [['', 'M16 15L29 22L16 29L3 22Z'], ['', 'M16 9L29 16L16 23L3 16Z'], ['solid', 'M16 3L29 10L16 17L3 10Z']],
  button: [['solid', 'M2 8H30V20H2Z'], ['cut', 'M8 14H18'], ['', 'M19 15L29 19.5L24.5 21L22.5 25.5Z']],
  new: [['', 'M5 5H27V27H5Z'], ['accent', 'M16 10.5V21.5M10.5 16H21.5']],
  missing: [['dashed', 'M5 5H27V27H5Z'], ['accent', 'M11.5 11.5L20.5 20.5M20.5 11.5L11.5 20.5']],
  lock: [['line', 'M10 14V10a6 6 0 0 1 12 0V14'], ['solid', 'M6 14H26V28H6Z'], ['cut', 'M16 19V23']],
  // Qué pasa
  branch: [['line', 'M10 10V22M22 13C22 19 10 16 10 22'], ['', circle(10, 7, 3)], ['', circle(10, 25, 3)], ['solid', circle(22, 10, 3)]],
  merge: [['line', 'M10 10V22M10 10C10 17 15 19 19 19'], ['', circle(10, 7, 3)], ['', circle(10, 25, 3)], ['solid', circle(22, 19, 3)]],
  advice: [['', 'M4 5H28V21H15L9 27V21H4Z'], ['accent', 'M9 11H23M9 15.5H17']],
  search: [['line', 'M21.5 21.5L29 29'], ['', circle(14, 14, 10)], ['accent', 'M9.5 14L13 17.5L19 11']],
  scan: [['line', 'M4 10V4H10M22 4H28V10M28 22V28H22M10 28H4V22'], ['line', 'M9 11H23M9 21H23'], ['accent', 'M1 16H31']],
  unseen: [['', 'M3 16C7 9 11 7 16 7S25 9 29 16C25 23 21 25 16 25S7 23 3 16Z'], ['line', circle(16, 16, 4)], ['accent', 'M6 27L26 5']],
  stop: [['solid', 'M11 3H21L29 11V21L21 29H11L3 21V11Z'], ['cut', 'M11.5 11.5L20.5 20.5M20.5 11.5L11.5 20.5']],
  gauge: [['', 'M4 24a12 12 0 1 1 24 0Z'], ['line', 'M8 24H10M22 24H24M16 14V16'], ['accent', 'M16 24L21 17']],
  clock: [['', circle(16, 16, 12)], ['accent', 'M16 9V16L21 19']],
  loop: [['line', 'M26 13A11 11 0 0 0 6 11M6 19A11 11 0 0 0 26 21'], ['accent', 'M6 5V11H12M26 27V21H20']],
};
