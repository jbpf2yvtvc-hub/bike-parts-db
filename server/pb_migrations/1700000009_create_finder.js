/// <reference path="../pb_data/types.d.ts" />

// Bike Finder (§13): two owner-scoped collections.
//  - finder_candidates: the user's list of brand/model lines worth hunting for.
//    `starter_key` marks rows copied from the built-in starter list
//    (client/src/lib/finder-data.ts) so a second import never duplicates them.
//  - finder_listings: individual bikes the user found for sale. `candidate`
//    and `bike` are optional links; app code checks both belong to the owner.
//    `bike` is set by "Bought it — add to my bikes".
migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users');
    const bikes = app.findCollectionByNameOrId('bikes');

    // An update may never hand a record to another user.
    const ownerKept =
      'owner = @request.auth.id && (@request.body.owner:isset = false || @request.body.owner = @request.auth.id)';

    const candidates = new Collection({
      type: 'base',
      name: 'finder_candidates',
      listRule: 'owner = @request.auth.id',
      viewRule: 'owner = @request.auth.id',
      createRule: '@request.auth.id != "" && owner = @request.auth.id',
      updateRule: ownerKept,
      deleteRule: 'owner = @request.auth.id',
      fields: [
        {
          name: 'owner',
          type: 'relation',
          required: true,
          collectionId: users.id,
          cascadeDelete: true,
          maxSelect: 1
        },
        { name: 'brand', type: 'text', required: true, max: 80 },
        { name: 'models', type: 'text', required: true, max: 300 },
        { name: 'years', type: 'text', max: 40 },
        {
          name: 'material',
          type: 'select',
          maxSelect: 1,
          values: ['steel', 'aluminum', 'titanium', 'carbon', 'other']
        },
        { name: 'tier', type: 'select', maxSelect: 1, values: ['entry', 'mid', 'high'] },
        { name: 'notes', type: 'text', max: 1000 },
        { name: 'starred', type: 'bool' },
        { name: 'starter_key', type: 'text', max: 60 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
      ],
      indexes: [
        'CREATE INDEX `idx_finder_candidates_owner` ON `finder_candidates` (`owner`, `brand`)'
      ]
    });
    app.save(candidates);

    // That a linked candidate/bike is the caller's own is checked in app code
    // (client/src/lib/server/finder.ts), the same way parts → bikes links are.
    const listings = new Collection({
      type: 'base',
      name: 'finder_listings',
      listRule: 'owner = @request.auth.id',
      viewRule: 'owner = @request.auth.id',
      createRule: '@request.auth.id != "" && owner = @request.auth.id',
      updateRule: ownerKept,
      deleteRule: 'owner = @request.auth.id',
      fields: [
        {
          name: 'owner',
          type: 'relation',
          required: true,
          collectionId: users.id,
          cascadeDelete: true,
          maxSelect: 1
        },
        {
          name: 'candidate',
          type: 'relation',
          required: false,
          collectionId: candidates.id,
          cascadeDelete: false,
          maxSelect: 1
        },
        {
          name: 'bike',
          type: 'relation',
          required: false,
          collectionId: bikes.id,
          cascadeDelete: false,
          maxSelect: 1
        },
        { name: 'url', type: 'text', max: 2000 },
        { name: 'brand', type: 'text', required: true, max: 80 },
        { name: 'model', type: 'text', max: 120 },
        { name: 'year', type: 'number', onlyInt: true },
        { name: 'frame_size', type: 'text', max: 40 },
        {
          name: 'material',
          type: 'select',
          maxSelect: 1,
          values: ['steel', 'aluminum', 'titanium', 'carbon', 'other']
        },
        { name: 'rear_speeds', type: 'number', onlyInt: true },
        {
          name: 'brakes',
          type: 'select',
          maxSelect: 1,
          values: ['v-brake', 'cantilever', 'u-brake', 'disc']
        },
        { name: 'wheel_size', type: 'select', maxSelect: 1, values: ['26', '27.5', '29', 'other'] },
        { name: 'price', type: 'number' },
        { name: 'shipping', type: 'number' },
        { name: 'site', type: 'text', max: 60 },
        { name: 'location', type: 'text', max: 120 },
        {
          name: 'condition',
          type: 'select',
          maxSelect: 1,
          values: ['excellent', 'good', 'fair', 'project']
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['watching', 'contacted', 'test_ride', 'bought', 'passed', 'gone']
        },
        { name: 'found_on', type: 'date' },
        { name: 'notes', type: 'text', max: 2000 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true }
      ],
      indexes: [
        'CREATE INDEX `idx_finder_listings_owner_status` ON `finder_listings` (`owner`, `status`)'
      ]
    });
    app.save(listings);
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('finder_listings'));
    app.delete(app.findCollectionByNameOrId('finder_candidates'));
  }
);
