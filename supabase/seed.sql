insert into public.categories (name, slug) values
  ('Bags', 'bags'),
  ('Decorations', 'decorations'),
  ('Toys', 'toys');

insert into public.products (name, description, price_cents, image, category_id)
select p.name, p.description, p.price_cents, p.image, c.id
from (values
  ('Meadow tote',        'A roomy hand-stitched tote for everyday errands.',       12300, 'images/featured/featured-1.jpg', 'bags'),
  ('Pocket pouch',       'Small zip pouch for keys, cards and a lipstick.',          4300, 'images/featured/featured-2.jpg', 'bags'),
  ('Market shopper',     'Light foldable shopper that fits in a coat pocket.',       3900, 'images/featured/featured-3.jpg', 'bags'),
  ('Weekend satchel',    'Soft satchel with a long adjustable strap.',               7200, 'images/featured/featured-4.jpg', 'bags'),
  ('Canvas backpack',    'Sturdy canvas backpack with two inner pockets.',           8400, 'images/featured/featured-5.jpg', 'bags'),
  ('Evening clutch',     'Quilted clutch with a magnetic clasp.',                    9900, 'images/featured/featured-6.jpg', 'bags'),
  ('Garden wall hanging','Woven wall hanging in warm autumn colours.',               7200, 'images/featured/featured-4.jpg', 'decorations'),
  ('Linen cushion',      'Embroidered linen cushion cover, 45 x 45 cm.',             3900, 'images/featured/featured-3.jpg', 'decorations'),
  ('Ceramic vase',       'Hand-glazed vase for dried flowers.',                      4300, 'images/featured/featured-2.jpg', 'decorations'),
  ('Paper lantern set',  'Set of three folding lanterns for the garden.',           12300, 'images/featured/featured-1.jpg', 'decorations'),
  ('Felt fox',           'Soft felt fox, stuffed with natural wool.',                8400, 'images/featured/featured-5.jpg', 'toys'),
  ('Wooden train',       'Painted wooden train with four carriages.',                9900, 'images/featured/featured-7.jpg', 'toys'),
  ('Knitted bunny',      'Hand-knitted bunny in organic cotton.',                    9900, 'images/featured/featured-8.jpg', 'toys')
) as p(name, description, price_cents, image, category_slug)
join public.categories c on c.slug = p.category_slug;
