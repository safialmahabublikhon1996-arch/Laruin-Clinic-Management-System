'use strict';
const { registerCrud } = require('../../core/crud');

/* Bengali dosage instructions offered in the prescription form. */
const DOSAGE_OPTIONS = ['সকালে ও রাতে খাবার পর', 'দিনে ৩ বার খাবার পর', 'রাতে ঘুমানোর আগে', 'সকালে খালি পেটে'];

module.exports = {
  name: 'opd-prescription',
  collections: ['visits'],
  seed() { return { visits: [] }; },
  register(router) { registerCrud(router, 'visits'); },
  DOSAGE_OPTIONS,
};
