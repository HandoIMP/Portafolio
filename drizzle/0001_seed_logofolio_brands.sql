INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Alugama', '/logofolio/alugama.webp', 1
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/alugama.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Aurea', '/logofolio/aurea.webp', 2
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/aurea.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'EcoTours', '/logofolio/ecotours.webp', 3
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/ecotours.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Electromecánica', '/logofolio/electromecanica.webp', 4
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/electromecanica.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Fundación', '/logofolio/fundacion.webp', 5
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/fundacion.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Go Glass', '/logofolio/goglass.webp', 6
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/goglass.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'HC Construcción', '/logofolio/hcconstruccion.webp', 7
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/hcconstruccion.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Innertly', '/logofolio/innertly.webp', 8
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/innertly.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'ISH', '/logofolio/ish.webp', 9
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/ish.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Las Luchas', '/logofolio/las-luchas.webp', 10
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/las-luchas.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Los Toros', '/logofolio/lostoros.webp', 11
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/lostoros.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Nalu 1', '/logofolio/nalu1.webp', 12
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/nalu1.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Nalu 2', '/logofolio/nalu2.webp', 13
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/nalu2.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Página 5', '/logofolio/Página 5.webp', 14
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/Página 5.webp');
--> statement-breakpoint
INSERT INTO brands (name, logo_svg_or_url, sort_order)
SELECT 'Página 11', '/logofolio/Página 11.webp', 15
WHERE NOT EXISTS (SELECT 1 FROM brands WHERE logo_svg_or_url = '/logofolio/Página 11.webp');
