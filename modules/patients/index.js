'use strict';
const { registerCrud } = require('../../core/crud');

module.exports = {
  name: 'patients',
  collections: ['patients'],
  seed() {
    return {
      patients: [
        { id: 'p1', name: 'Sample Patient A', age: 34, gender: 'Male', phone: '01XXXXXXXXX', bloodGroup: 'B+', address: 'Sample area' },
        { id: 'p2', name: 'Sample Patient B', age: 28, gender: 'Female', phone: '01XXXXXXXXX', bloodGroup: 'O+', address: 'Sample area' },
      ],
    };
  },
  register(router) { registerCrud(router, 'patients'); },
};
