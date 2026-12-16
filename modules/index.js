'use strict';
/* Module registry — the ONE place modules are listed, in sidebar order.
   Adding a module = create modules/<name>/ + add one line here (+ one
   <script> line in public/index.html for its view). See docs/MODULES.md.
   Each module exports: { name, collections[], seed?(today), register(router) } */
module.exports = [
  require('./dashboard'),
  require('./patients'),
  require('./doctors'),
  require('./appointments'),
  require('./opd-prescription'),
  require('./diagnostics'),
  require('./payment'),
  require('./inventory'),
  require('./reports'),
  require('./users-roles'),
  require('./settings'),
];
