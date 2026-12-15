-- Update image URLs from old Lovable CDN to local /assets/ paths
-- Run in Supabase Dashboard -> SQL Editor after supabase-setup.sql

-- Homepage hero image
update public.homepage_contents
set hero_image_url = '/assets/coffee-bet-mural.jpg'
where id = true;

-- About page images
update public.about_contents
set
  image_url = '/assets/coffee-bet-reading-corner.jpg',
  secondary_image_url = '/assets/coffee-bet-green-wall.jpg'
where id = true;

-- Gallery images
update public.gallery_images
set image_url = '/assets/coffee-bet-counter.jpg'
where display_order = 1;

update public.gallery_images
set image_url = '/assets/coffee-bet-green-wall.jpg'
where display_order = 2;

update public.gallery_images
set image_url = '/assets/coffee-bet-reading-corner.jpg'
where display_order = 3;

update public.gallery_images
set image_url = '/assets/coffee-bet-mural.jpg'
where display_order = 4;
