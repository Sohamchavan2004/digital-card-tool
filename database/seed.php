<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/app.php';

function build_stelanore_template_json(): array
{
    return [
        'schemaVersion' => '1.0',
        'templateKey' => 'stelanore',
        'template' => [
            'key' => 'stelanore',
            'name' => 'Stelanore',
            'category' => 'Beauty & Wellness',
            'version' => '1.0',
        ],
        'meta' => [
            'title' => 'Stelanore Stela Care | Herbal and Natural, Henna & Beauty Care Since 1997',
            'description' => 'Official digital business card of Stelanore Global Ventures - herbal and natural cosmetics, henna, body care and baby care since 1997.',
            'ogImage' => 'stelanore-card/photos/logo.png',
            'themeColorLight' => '#FAE3EB',
            'themeColorDark' => '#B3065F',
            'faviconIco' => 'stelanore-card/favicon.ico',
            'faviconSvg' => 'stelanore-card/favicon.svg',
            'favicon32' => 'stelanore-card/photos/favicon-32.png',
            'favicon96' => 'stelanore-card/photos/favicon-96.png',
            'favicon192' => 'stelanore-card/photos/favicon-192.png',
            'favicon512' => 'stelanore-card/photos/favicon-512.png',
            'appleTouchIcon' => 'stelanore-card/photos/apple-touch-icon.png',
        ],
        'theme' => [
            'primaryColor' => '#00471D',
            'secondaryColor' => '#1E5C33',
            'accentColor' => '#D5EB89',
            'backgroundColor' => '#FCE4EC',
            'surfaceColor' => '#FFFFFF',
            'textColor' => '#00471D',
            'mutedTextColor' => '#1E5C33',
            'borderColor' => '#E2E8E4',
            'headingFont' => 'Plus Jakarta Sans',
            'bodyFont' => 'Plus Jakarta Sans',
            'monoFont' => 'JetBrains Mono',
            'cardRadius' => '20px',
            'buttonRadius' => '14px',
        ],
        'navigation' => [
            'type' => 'dock',
            'enabled' => true,
            'tabs' => [
                ['id' => 'home', 'label' => 'Card', 'icon' => 'home', 'enabled' => true],
                ['id' => 'brochure', 'label' => 'Brochure', 'icon' => 'book', 'enabled' => true],
                ['id' => 'about', 'label' => 'About', 'icon' => 'award', 'enabled' => true],
                ['id' => 'contact', 'label' => 'Contact', 'icon' => 'mail', 'enabled' => true],
            ],
        ],
        'layout' => [
            'mode' => 'section',
            'responsive' => true,
            'canvas' => ['width' => 420, 'height' => 860],
            'sections' => [
                [
                    'id' => 'sec_hero',
                    'name' => 'Hero Brand Header',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'alignment' => 'center', 'padding' => '14px 14px 12px'],
                    'style' => [
                        'backgroundColor' => '#d5eb89',
                        'backgroundImage' => 'stelanore-card/photos/hero-background-green.png',
                        'borderRadius' => '20px',
                    ],
                    'elements' => [
                        [
                            'id' => 'el_hero_logo',
                            'type' => 'logo',
                            'name' => 'Brand Logo',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => ['src' => 'stelanore-card/photos/logo.png', 'alt' => 'Stelanore Stela Care', 'href' => ''],
                            'style' => ['width' => '140px', 'height' => 'auto', 'borderRadius' => '14px', 'padding' => '0px'],
                            'responsive' => ['mobile' => ['width' => '140px']],
                            'tracking' => ['enabled' => false, 'event' => 'logo_click'],
                        ],
                        [
                            'id' => 'el_hero_tagline',
                            'type' => 'text',
                            'name' => 'Hero Tagline Pill',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 2,
                            'content' => [
                                'text' => 'Manufacturer & Exporters of Skin Care, Hair Care, Baby Care, Henna Products & Cosmetics & Perfumes',
                                'variant' => 'pill',
                            ],
                            'style' => ['fontSize' => '10px', 'color' => '#00471D', 'backgroundColor' => 'transparent', 'borderRadius' => '0px', 'padding' => '4px 8px 0', 'textAlign' => 'center'],
                            'responsive' => ['mobile' => ['fontSize' => '9.5px']],
                            'tracking' => ['enabled' => false],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_executives',
                    'name' => 'Executive Switcher & Profile',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'alignment' => 'stretch', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_exec_switcher',
                            'type' => 'executive_switcher',
                            'name' => 'Executive Team Profiles',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'showSaveVcf' => true,
                                'whatsappTemplate' => 'Hello {first}, I came across your Stelanore digital card and would love to know more about your product range.',
                                'executives' => [
                                    [
                                        'id' => 'asha',
                                        'first' => 'Asha',
                                        'last' => 'Agarwal',
                                        'role' => 'Founder and Managing Director',
                                        'tag' => 'Founder',
                                        'tel' => '+919867624097',
                                        'disp' => '+91 98676 24097',
                                        'email' => 'asha@stelanore.com',
                                        'avatar' => 'stelanore-card/photos/asha-avatar.jpg',
                                        'photo' => 'stelanore-card/photos/asha.jpg',
                                        'bio' => 'Founded Stelanore in 1997 with a pioneering vision for herbal and natural wellness and chemical-free cosmetics. Leading formulation development, ethical sourcing, and manufacturing excellence for over 27 years.',
                                    ],
                                    [
                                        'id' => 'khushi',
                                        'first' => 'Khushi',
                                        'last' => 'Agarwal',
                                        'role' => 'Managing Director',
                                        'tag' => 'Director',
                                        'tel' => '+917021420595',
                                        'disp' => '+91 70214 20595',
                                        'email' => 'khushi@stelanore.com',
                                        'avatar' => 'stelanore-card/photos/khushi-avatar.jpg',
                                        'photo' => 'stelanore-card/photos/khushi.jpg',
                                        'bio' => 'Leading international brand strategy, contemporary clean-beauty expansions, and global marketing. Fusing heritage herbal and natural principles with modern aesthetic standards across export territories.',
                                    ],
                                    [
                                        'id' => 'dhruv',
                                        'first' => 'Dhruv',
                                        'last' => 'Devani',
                                        'role' => 'Export Sales Manager',
                                        'tag' => 'Sales',
                                        'tel' => '+919326448370',
                                        'disp' => '+91 93264 48370',
                                        'email' => 'exportsales@stelanore.com',
                                        'avatar' => 'stelanore-card/photos/dhruv-avatar.jpg',
                                        'photo' => 'stelanore-card/photos/dhruv.jpg',
                                        'bio' => 'Directs global supply chains, international shipping, export documentation, and partner accounts for distributors across the Middle East, Africa, Europe, and Asia.',
                                    ],
                                ],
                            ],
                            'style' => ['borderRadius' => '20px', 'backgroundColor' => '#FFFFFF'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'executive_action'],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_stats',
                    'name' => 'Trust & Heritage Stats Strip',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_stats_strip',
                            'type' => 'stats_strip',
                            'name' => 'Heritage Stats',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'items' => [
                                    ['icon' => 'award', 'val' => '1997', 'lbl' => 'ESTABLISHED'],
                                    ['icon' => 'leaf', 'val' => 'Herbal', 'lbl' => '& NATURAL'],
                                    ['icon' => 'globe', 'val' => 'Manufacturer', 'lbl' => '& EXPORTERS'],
                                ],
                            ],
                            'style' => ['color' => '#1F1218'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_bento',
                    'name' => 'Bento Navigation & Concierge',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'gap' => '12px', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_bento_tiles',
                            'type' => 'bento_tiles',
                            'name' => 'Quick Navigation Tiles',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'tiles' => [
                                    ['badge' => 'CATALOGUE', 'title' => 'Brochure', 'icon' => 'book', 'goView' => 'brochure', 'bgColor' => '#d5eb89', 'textColor' => '#00471D'],
                                    ['badge' => 'HERITAGE', 'title' => 'About Us', 'icon' => 'leaf', 'goView' => 'about', 'bgColor' => '#d5eb89', 'textColor' => '#00471D'],
                                ],
                                'concierge' => [
                                    'enabled' => true,
                                    'eyebrow' => 'DIRECT CONCIERGE',
                                    'heading' => 'Get in Touch',
                                    'actionLabel' => 'Connect',
                                    'goView' => 'contact',
                                ],
                            ],
                            'style' => ['borderRadius' => '18px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'tile_click'],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_brochures',
                    'name' => 'Brochures & Catalogues',
                    'view' => 'brochure',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_brochure_header',
                            'type' => 'heading',
                            'name' => 'Brochure View Heading',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'eyebrow' => 'PORTFOLIO',
                                'title' => 'Selected Catalogues',
                                'subtitle' => 'Henna, Hair Care, Skin Care, Baby Care, Deo & Perfume Range',
                            ],
                            'style' => ['textAlign' => 'left'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_catalog_list',
                            'type' => 'catalog_list',
                            'name' => 'Official Brochures & Modal',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 2,
                            'content' => [
                                'filters' => [
                                    ['key' => 'all', 'label' => 'All'],
                                    ['key' => 'stelacare', 'label' => 'Stela Care'],
                                    ['key' => 'stelanore', 'label' => 'Stelanore'],
                                ],
                                'items' => [
                                    [
                                        'id' => 'stelacare',
                                        'cat' => 'stelacare',
                                        'badge' => 'OFFICIAL BROCHURE • LATEST EDITION',
                                        'name' => 'Stela Care Brochure',
                                        'desc' => 'Complete range of Stela Care products — Herbal and Natural Skin Care, Henna, Hair Care, Baby Care, Deo & Perfumes, Roll-Ons and Perfumery range.',
                                        'coverImg' => 'stelanore-card/photos/brochure-cover.jpg',
                                        'pdfUrl' => 'stelanore-card/pdf/Stelanore-Stela-Care-Brochure-2026.pdf',
                                        'pagesSpec' => '78 Pages • 26 MB',
                                        'standardsSpec' => 'GMP • Herbal and Natural',
                                        'exportSpec' => '35+ Countries',
                                        'whatsappHref' => 'https://wa.me/919867624097?text=Hello%20Stelanore,%20I%20am%20interested%20in%20the%20Stelanore%20Stela%20Care%202026%20Official%20Brochure.',
                                    ],
                                    [
                                        'id' => 'stelanore',
                                        'cat' => 'stelanore',
                                        'badge' => 'OFFICIAL BROCHURE • LATEST EDITION',
                                        'name' => 'Stelanore Product Brochure',
                                        'desc' => 'Discover Stelanore — a premium beauty brand offering exquisite skincare, haircare and personal care products, crafted for quality, care and elegance.',
                                        'coverImg' => 'stelanore-card/photos/stelanore-brochure-cover.jpg',
                                        'pdfUrl' => 'stelanore-card/pdf/Stelanore Brochure 2026.pdf',
                                        'pagesSpec' => '42 Pages • 10 MB',
                                        'standardsSpec' => 'ISO 9001:2015 • GMP',
                                        'exportSpec' => '35+ Countries',
                                        'whatsappHref' => 'https://wa.me/919867624097?text=Hello%20Stelanore,%20I%20am%20interested%20in%20the%20Stelanore%20Product%20Brochure.',
                                    ],
                                ],
                            ],
                            'style' => ['borderRadius' => '18px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'brochure_click'],
                        ],
                        [
                            'id' => 'el_compliance_box',
                            'type' => 'compliance_box',
                            'name' => 'International Manufacturing Standards',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 3,
                            'content' => [
                                'title' => 'International Manufacturing Standards',
                                'items' => [
                                    ['icon' => 'award', 'label' => 'ISO 9001:2015'],
                                    ['icon' => 'check', 'label' => 'GMP Certified'],
                                    ['icon' => 'leaf', 'label' => 'Herbal and Natural'],
                                    ['icon' => 'globe', 'label' => 'Manufacturer and Exporter'],
                                ],
                            ],
                            'style' => ['borderRadius' => '18px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_bulk_cta',
                            'type' => 'bulk_cta',
                            'name' => 'Looking for Bulk Quantity',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 4,
                            'content' => [
                                'title' => 'Looking for Bulk Quantity',
                                'desc' => 'Speak directly with our export management team for volume pricing and international distribution.',
                                'buttonText' => 'Contact Export Team',
                                'goView' => 'contact',
                            ],
                            'style' => ['borderRadius' => '18px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'bulk_cta_click'],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_about',
                    'name' => 'About & Heritage',
                    'view' => 'about',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_about_header',
                            'type' => 'heading',
                            'name' => 'About View Heading',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'eyebrow' => 'Our Story • Since 1997',
                                'title' => 'About Stela Care',
                                'subtitle' => 'Herbal and natural care & beauty, trusted since 1997.',
                            ],
                            'style' => ['textAlign' => 'left'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_banner',
                            'type' => 'image',
                            'name' => 'Heritage Quote Banner',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 2,
                            'content' => [
                                'src' => 'stelanore-card/photos/herbal-beauty-care.png',
                                'alt' => 'Herbal & Natural beauty care - Made in India, since 1997',
                            ],
                            'style' => ['width' => '100%', 'borderRadius' => '16px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_metrics',
                            'type' => 'metrics_grid',
                            'name' => '4-Pillar Trust Metrics',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 3,
                            'content' => [
                                'items' => [
                                    ['top' => '1997', 'bot' => 'ESTABLISHED'],
                                    ['icon' => 'leaf', 'bot' => 'HERBAL AND NATURAL'],
                                    ['top' => '35+', 'bot' => 'COUNTRIES'],
                                    ['top' => 'GMP', 'bot' => 'CERTIFIED'],
                                ],
                            ],
                            'style' => ['borderRadius' => '16px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_story',
                            'type' => 'about_story',
                            'name' => 'Company Story & Badges',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 4,
                            'content' => [
                                'paragraphs' => [
                                    'Stelanore Stela Care Products is a trusted and reputed manufacturer of herbal and natural cosmetics, body care and baby care products from India. Established in 1997, we are known for delivering high-quality, pure formulations that meet rigorous international standards.',
                                    'With modern manufacturing infrastructure and a dedicated team of cosmetic experts, we formulate, export and supply henna and henna-based cosmetics along with natural beauty care solutions designed for global markets.',
                                ],
                                'chips' => [
                                    ['label' => 'Est. 1997', 'color' => 'gold', 'icon' => 'award'],
                                    ['label' => 'Herbal and Natural', 'color' => 'green', 'icon' => 'leaf'],
                                    ['label' => 'Manufacturer and Exporter', 'color' => 'blue', 'icon' => 'globe'],
                                    ['label' => 'International Standards', 'color' => 'purple', 'icon' => 'check'],
                                ],
                            ],
                            'style' => ['borderRadius' => '18px', 'backgroundColor' => '#FFFFFF'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_timeline',
                            'type' => 'timeline',
                            'name' => 'Company Milestone Timeline',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 5,
                            'content' => [
                                'nodes' => [
                                    ['year' => '1997', 'title' => 'Inception in Mumbai', 'desc' => 'Founded with a focus on pure Rajasthani natural henna and traditional herbal and natural hair care formulations.'],
                                    ['year' => '2002', 'title' => 'First Export Consignments', 'desc' => 'Expanded into international export markets across the GCC, Southeast Asia and European specialty distributors.'],
                                    ['year' => '2010', 'title' => 'Modern GMP Facility', 'desc' => 'Commissioned state-of-the-art cleanroom manufacturing, automated bottling and expanded into private-label OEM.'],
                                    ['year' => '2015', 'title' => 'Omnichannel Portfolio Launch', 'desc' => 'Expanded into omnichannel retail and master export portfolio spanning Hair Care, Body Care, and Pediatric Baby Care across 35+ international markets.', 'active' => true],
                                ],
                            ],
                            'style' => ['borderRadius' => '18px', 'backgroundColor' => '#FFFFFF'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_pillars',
                            'type' => 'pillars_grid',
                            'name' => 'Formulation Excellence Pillars',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 6,
                            'content' => [
                                'heading' => 'Formulation Excellence',
                                'items' => [
                                    ['icon' => 'leaf', 'title' => 'Pure Sourcing', 'desc' => 'Direct from organic farms in Rajasthan & Kerala'],
                                    ['icon' => 'check', 'title' => 'Safe & Tested', 'desc' => 'PPD-free, paraben-free & cruelty-free'],
                                    ['icon' => 'globe', 'title' => 'Export Ready', 'desc' => 'International COA, MSDS & phytosanitary docs'],
                                ],
                            ],
                            'style' => [],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_team',
                            'type' => 'team_grid',
                            'name' => 'Executive Leadership',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 7,
                            'content' => [
                                'heading' => 'Executive Leadership',
                                'members' => [
                                    [
                                        'name' => 'Asha Agarwal',
                                        'tag' => 'Founder',
                                        'role' => 'Founder and Managing Director',
                                        'photo' => 'stelanore-card/photos/asha.jpg',
                                        'bio' => 'Founded Stelanore in 1997 with a pioneering vision for herbal and natural wellness and chemical-free cosmetics. Leading formulation development, ethical sourcing, and manufacturing excellence for over 27 years.',
                                        'buttonText' => 'View Contact Card',
                                    ],
                                    [
                                        'name' => 'Khushi Agarwal',
                                        'tag' => 'Director',
                                        'role' => 'Managing Director',
                                        'photo' => 'stelanore-card/photos/khushi.jpg',
                                        'bio' => 'Leading international brand strategy, contemporary clean-beauty expansions, and global marketing. Fusing heritage herbal and natural principles with modern aesthetic standards across export territories.',
                                        'buttonText' => 'View Contact Card',
                                    ],
                                    [
                                        'name' => 'Dhruv Devani',
                                        'tag' => 'Sales',
                                        'role' => 'Export Sales Manager',
                                        'photo' => 'stelanore-card/photos/dhruv.jpg',
                                        'bio' => 'Directs global supply chains, international shipping, export documentation, and partner accounts for distributors across the Middle East, Africa, Europe, and Asia.',
                                        'buttonText' => 'View Contact Card',
                                    ],
                                ],
                            ],
                            'style' => [],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_about_brochure_strip',
                            'type' => 'brochure_strip',
                            'name' => 'About Brochure Banner',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 8,
                            'content' => [
                                'title' => 'Stela Care Brochure Latest',
                                'desc' => 'Explore our specialized hair, body, and baby care export catalogues.',
                                'thumb' => 'stelanore-card/photos/brochure-cover.jpg',
                                'buttonText' => 'View',
                                'goView' => 'brochure',
                            ],
                            'style' => ['borderRadius' => '18px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'brochure_strip_click'],
                        ],
                        [
                            'id' => 'el_about_website_btn',
                            'type' => 'button',
                            'name' => 'Visit Official Website Button',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 9,
                            'content' => [
                                'label' => 'Visit Our Website',
                                'icon' => 'globe',
                                'url' => 'https://stelanore.com/',
                                'variant' => 'ghost',
                                'modalTitle' => 'Official Websites',
                                'modalItems' => [
                                    ['label' => 'stelanore.com', 'subtitle' => 'Stelanore Official Website', 'url' => 'https://stelanore.com/'],
                                    ['label' => 'stelacare.com', 'subtitle' => 'Stela Care Official Website', 'url' => 'https://stelacare.com/'],
                                ],
                            ],
                            'style' => ['borderRadius' => '14px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'website_click'],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_contact',
                    'name' => 'Contact Directory & Enquiry Form',
                    'view' => 'contact',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'padding' => '0px'],
                    'style' => ['backgroundColor' => 'transparent'],
                    'elements' => [
                        [
                            'id' => 'el_contact_header',
                            'type' => 'heading',
                            'name' => 'Contact View Heading',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'eyebrow' => 'Get in Touch',
                                'title' => "Let's work together",
                                'livePill' => '• Mon–Sat, 10:00 AM–6:00 PM IST',
                            ],
                            'style' => ['textAlign' => 'left'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_company_info',
                            'type' => 'business_info',
                            'name' => 'Company Address & Directory',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 2,
                            'content' => [
                                'companyName' => 'Stelanore Global Ventures',
                                'address' => 'Cyber One (Green Scape), 1404, 14th Floor, Sector 30A, Vashi, Navi Mumbai – 400703, Maharashtra, India',
                                'hoursNote' => 'Closed on Sundays',
                                'mapsUrl' => 'https://www.google.com/maps/place/Stelanore+Global+Ventures/@19.0676352,72.9903246,17z/data=!3m1!4b1!4m6!3m5!1s0x3be7c12cb88cc2d5:0x71e8d775841a80cf!8m2!3d19.0676352!4d72.9928995!16s%2Fg%2F11swwv7lv3',
                                'officialDeskLabel' => 'Official Email',
                                'officialEmails' => 'contact@stelanore.com • stelanore@gmail.com',
                                'officialEmailHref' => 'mailto:contact@stelanore.com',
                                'directory' => [
                                    ['initials' => 'AA', 'name' => 'Asha Agarwal', 'role' => 'Founder and Managing Director', 'tel' => '+919867624097', 'disp' => '+91 98676 24097', 'email' => 'asha@stelanore.com'],
                                    ['initials' => 'KA', 'name' => 'Khushi Agarwal', 'role' => 'Managing Director', 'tel' => '+917021420595', 'disp' => '+91 70214 20595', 'email' => 'khushi@stelanore.com'],
                                    ['initials' => 'DD', 'name' => 'Dhruv Devani', 'role' => 'Export Sales Manager', 'tel' => '+919326448370', 'disp' => '+91 93264 48370', 'email' => 'exportsales@stelanore.com'],
                                ],
                                'socialLinks' => [
                                    ['platform' => 'instagram', 'label' => '@stelanore.in', 'subtitle' => 'Stelanore Products', 'url' => 'https://www.instagram.com/stelanore.in/'],
                                    ['platform' => 'instagram', 'label' => '@stelacare.in', 'subtitle' => 'Stela Care Products', 'url' => 'https://www.instagram.com/stelacare.in'],
                                    ['platform' => 'facebook', 'label' => 'Facebook', 'url' => 'https://www.facebook.com/stelanorebeautyproducts'],
                                    ['platform' => 'linkedin', 'label' => 'LinkedIn', 'url' => 'https://www.linkedin.com/company/stelanore/'],
                                    ['platform' => 'website', 'label' => 'stelanore.com', 'subtitle' => 'Stelanore Official Website', 'url' => 'https://stelanore.com/'],
                                    ['platform' => 'website', 'label' => 'stelacare.com', 'subtitle' => 'Stela Care Official Website', 'url' => 'https://stelacare.com/'],
                                ],
                            ],
                            'style' => ['borderRadius' => '18px', 'backgroundColor' => '#FFFFFF'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'map_click'],
                        ],
                        [
                            'id' => 'el_enquiry_form',
                            'type' => 'form',
                            'name' => 'Inbound Enquiry Form',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 4,
                            'content' => [
                                'formId' => 'main_enquiry',
                                'title' => 'Send an enquiry',
                                'subtitle' => 'Direct submission to executive CRM. We reply within one working day.',
                                'submitText' => 'Submit',
                                'successMessage' => 'Thank you! Your enquiry has been sent to our team.',
                                'showExecutiveRecipient' => true,
                                'showWhatsAppButton' => true,
                                'showEmailButton' => true,
                                'interests' => [
                                    'Official Latest Brochure',
                                    'Henna & Henna hair dye products',
                                    'Skin Care Products',
                                    'Hair Care Products',
                                    'Baby Care Products',
                                    "Deodorants & Perfumes, Roll On's & Perfumery Compound",
                                ],
                            ],
                            'style' => ['borderRadius' => '18px', 'backgroundColor' => '#FFFFFF'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'form_submit'],
                        ],
                    ],
                ],
            ],
        ],
    ];
}

function build_minimal_business_template_json(): array
{
    return [
        'schemaVersion' => '1.0',
        'template' => [
            'name' => 'Modern Minimal Business Card',
            'category' => 'Professional',
            'version' => '1.0',
        ],
        'meta' => [
            'title' => 'Alex Rivera | Principal Consultant',
            'description' => 'Digital business card for Alex Rivera — Strategy, Operations & Advisory.',
            'ogImage' => 'logo.png',
            'themeColorLight' => '#EBF8F2',
            'themeColorDark' => '#1E7A52',
            'faviconIco' => 'favicon.ico',
            'faviconSvg' => '',
            'favicon32' => '',
            'favicon96' => '',
            'favicon192' => '',
            'favicon512' => '',
            'appleTouchIcon' => '',
        ],
        'theme' => [
            'primaryColor' => '#32B47C',
            'secondaryColor' => '#0F766E',
            'accentColor' => '#10B981',
            'backgroundColor' => '#F8FAFC',
            'surfaceColor' => '#FFFFFF',
            'textColor' => '#0F172A',
            'mutedTextColor' => '#64748B',
            'borderColor' => '#E2E8F0',
            'headingFont' => 'Plus Jakarta Sans',
            'bodyFont' => 'Plus Jakarta Sans',
            'monoFont' => 'JetBrains Mono',
            'cardRadius' => '18px',
            'buttonRadius' => '12px',
        ],
        'navigation' => [
            'type' => 'none',
            'enabled' => false,
            'tabs' => [
                ['id' => 'home', 'label' => 'Card', 'icon' => 'home', 'enabled' => true],
            ],
        ],
        'layout' => [
            'mode' => 'section',
            'responsive' => true,
            'canvas' => ['width' => 420, 'height' => 760],
            'sections' => [
                [
                    'id' => 'sec_min_hero',
                    'name' => 'Profile Hero',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'alignment' => 'center', 'padding' => '24px 20px'],
                    'style' => ['backgroundColor' => '#FFFFFF', 'borderRadius' => '20px'],
                    'elements' => [
                        [
                            'id' => 'el_min_logo',
                            'type' => 'logo',
                            'name' => 'Company Logo',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => ['src' => 'logo.png', 'alt' => 'Company Logo', 'href' => ''],
                            'style' => ['width' => '72px', 'height' => '72px', 'borderRadius' => '16px'],
                            'responsive' => ['mobile' => ['width' => '64px']],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_min_heading',
                            'type' => 'heading',
                            'name' => 'Name & Role',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 2,
                            'content' => ['eyebrow' => 'PRINCIPAL CONSULTANT', 'title' => 'Alex Rivera', 'subtitle' => 'Helping B2B teams scale operations and digital products.'],
                            'style' => ['textAlign' => 'center'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => false],
                        ],
                        [
                            'id' => 'el_min_cta',
                            'type' => 'button',
                            'name' => 'Book Discovery Call',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 3,
                            'content' => ['label' => 'Chat on WhatsApp', 'icon' => 'wa', 'url' => 'https://wa.me/919876543210', 'variant' => 'primary'],
                            'style' => ['borderRadius' => '12px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'whatsapp_click'],
                        ],
                    ],
                ],
                [
                    'id' => 'sec_min_form',
                    'name' => 'Quick Enquiry Form',
                    'view' => 'home',
                    'enabled' => true,
                    'layout' => ['display' => 'flex', 'direction' => 'column', 'padding' => '16px'],
                    'style' => ['backgroundColor' => '#FFFFFF', 'borderRadius' => '20px'],
                    'elements' => [
                        [
                            'id' => 'el_min_form',
                            'type' => 'form',
                            'name' => 'Contact Form',
                            'enabled' => true,
                            'locked' => false,
                            'order' => 1,
                            'content' => [
                                'formId' => 'quick_contact',
                                'title' => 'Get in Touch',
                                'subtitle' => 'Leave your details and I will reply shortly.',
                                'submitText' => 'Send Message',
                                'successMessage' => 'Message sent successfully!',
                                'showExecutiveRecipient' => false,
                                'showWhatsAppButton' => false,
                                'showEmailButton' => false,
                                'interests' => ['Consulting', 'Advisory', 'Partnership'],
                            ],
                            'style' => ['borderRadius' => '16px'],
                            'responsive' => ['mobile' => []],
                            'tracking' => ['enabled' => true, 'event' => 'form_submit'],
                        ],
                    ],
                ],
            ],
        ],
    ];
}

function build_cubit_template_json(): array
{
    return [
        'schemaVersion' => '2.0',
        'templateKey' => 'cubit',
        'template' => [
            'key' => 'cubit',
            'name' => 'Cubit',
            'category' => 'Real Estate',
            'version' => '1.0',
        ],
        'meta' => [
            'title' => 'Cubit Homes | Architecture, Interiors & Renovation in Navi Mumbai',
            'description' => 'Digital business card, turnkey interior portfolio, and consultation booking for Cubit Homes, Navi Mumbai.',
            'ogImage' => 'assets/templates/cubit/logo.png',
            'themeColorLight' => '#F3EFE8',
            'themeColorDark' => '#BD6B43',
            'faviconIco' => 'favicon.ico',
        ],
        'theme' => [
            'primaryColor' => '#BD6B43',
            'secondaryColor' => '#1D1A17',
            'backgroundColor' => '#FBF8F4',
            'surfaceColor' => '#FFFFFF',
            'textColor' => '#17130F',
            'buttonTextColor' => '#FFFFFF',
        ],
        'profile' => [
            'handle' => '@cubithomes',
            'name' => 'Cubit Homes',
            'designation' => 'Architecture · Interiors · Renovation',
            'tagline' => 'Banao apne sapno ka ghar, ho befikar.',
            'location' => 'Vashi, Navi Mumbai · Turnkey Execution',
        ],
        'buttons' => [
            'saveContactLabel' => 'Save Contact',
            'secondaryLabel' => 'Book Visit',
            'appointmentUrl' => 'https://calendly.com',
        ],
        'stats' => [
            ['value' => '10+', 'label' => 'Years Exp'],
            ['value' => '120+', 'label' => 'Homes Done'],
            ['value' => 'In-House', 'label' => 'Workshop'],
        ],
        'services' => [
            [
                'id' => 'interiors',
                'num' => '01',
                'title' => 'Full-Home Interior Design',
                'shortDesc' => 'Rooms that breathe & live larger',
                'desc' => 'Complete full-home interiors with proportion, natural light, and custom timber joinery, from 3D conceptualization to handover.',
                'price' => 'From ₹1,200 / sq.ft',
                'image' => 'assets/templates/cubit/home-1.jpg',
                'badge' => 'Residential',
            ],
            [
                'id' => 'renovation',
                'num' => '02',
                'title' => 'Turnkey Renovation',
                'shortDesc' => 'Reworking tired spaces with light',
                'desc' => 'Re-engineering tired layouts into spacious living spaces while respecting structure and maximizing functional square footage.',
                'price' => 'Custom Estimate',
                'image' => 'assets/templates/cubit/reno-1.jpg',
                'badge' => 'Renovation',
            ],
            [
                'id' => 'furniture',
                'num' => '03',
                'title' => 'Bespoke Space-Saving Furniture',
                'shortDesc' => 'Built in our own Navi Mumbai workshop',
                'desc' => 'Precision-engineered space-saving furniture, foldable dining sets, and custom storage fabricated in our dedicated facility.',
                'price' => 'Factory Direct',
                'image' => 'assets/templates/cubit/furniture-1.jpg',
                'badge' => 'Bespoke',
            ],
            [
                'id' => 'commercial',
                'num' => '04',
                'title' => 'Commercial & Wellness Spaces',
                'shortDesc' => 'Engineered for performance & brand',
                'desc' => 'Corporate offices, wellness centers, gyms, and retail environments designed for daily high performance and acoustic balance.',
                'price' => 'Turnkey Contract',
                'image' => 'assets/templates/cubit/raheja_gym.jpg',
                'badge' => 'Commercial',
            ],
        ],
        'projects' => [
            [
                'id' => 'versova',
                'title' => 'Versova Sea-Facing Residence',
                'location' => 'Versova, Mumbai',
                'category' => '3bhk',
                'tag' => '3 BHK · 1,450 sq.ft',
                'image' => 'assets/templates/cubit/versova.jpg',
            ],
            [
                'id' => 'goregaon',
                'title' => 'Oberoi Esquire Warm Modern',
                'location' => 'Goregaon East',
                'category' => '3bhk',
                'tag' => '3 BHK · Turnkey',
                'image' => 'assets/templates/cubit/goregaon.jpg',
            ],
            [
                'id' => 'raheja',
                'title' => 'Raheja Wellness & Fitness Studio',
                'location' => 'Navi Mumbai',
                'category' => 'commercial',
                'tag' => 'Commercial · 2,800 sq.ft',
                'image' => 'assets/templates/cubit/raheja_gym.jpg',
            ],
        ],
        'about' => [
            'quote' => 'A room should hold a feeling long before you can name it.',
            'attribution' => 'The Studio',
            'bio' => 'We design, craft, and execute bespoke living spaces with our own in-house furniture fabrication workshop in Navi Mumbai.',
            'process' => [
                ['title' => 'Design', 'caption' => '3D concepts & plans'],
                ['title' => 'Craft', 'caption' => 'Built in our workshop'],
                ['title' => 'Execute', 'caption' => 'Turnkey handover'],
            ],
            'facts' => [
                'headquarters' => 'Vashi, Navi Mumbai',
                'experience' => '10+ Years in Metro Mumbai',
                'workshop' => 'In-House Furniture Facility',
                'execution' => 'Turnkey Single-Point Delivery',
            ],
        ],
        'testimonials' => [
            [
                'author' => 'Ananya Deshmukh',
                'role' => '3 BHK, Versova',
                'rating' => 5,
                'quote' => 'Delivered on the exact promised date with zero hidden costs. Their workshop joinery is unmatched.',
            ],
            [
                'author' => 'Vikram Kulkarni',
                'role' => 'Turnkey Renovation, Vashi',
                'rating' => 5,
                'quote' => 'Transformed our 20-year-old apartment into an airy, sunlit home.',
            ],
        ],
        'contact' => [
            'phone' => '+91 80489 80741',
            'whatsapp' => '+918048980741',
            'whatsappMessage' => 'Hello Cubit Homes, I came across your digital card and would love to discuss an interior project.',
            'email' => 'info@cubithome.com',
            'website' => 'http://cubithomes.in',
            'address' => 'Shop 2, Shiv Shakti Apartment, Sector 26A, Vashi, Navi Mumbai',
            'mapsUrl' => 'https://maps.google.com/?q=Sector+26A+Vashi+Navi+Mumbai',
            'hours' => 'Mon–Sat · 10:00 AM – 7:30 PM',
        ],
        'social' => [
            'instagram' => 'https://instagram.com/cubithomes',
            'linkedin' => 'https://linkedin.com/company/cubithomes',
            'youtube' => 'https://youtube.com/@cubithomes',
        ],
        'form' => [
            'title' => 'Start Your Project',
            'subtitle' => 'We’ll follow up on WhatsApp or by phone.',
            'submitText' => 'Request Consultation',
            'successMessage' => 'Thank you! Our studio team will reach out shortly.',
            'interests' => ['Full-Home Interiors', 'Turnkey Renovation', 'Bespoke Furniture', 'Commercial'],
        ],
        'images' => [
            'logo' => 'assets/templates/cubit/logo.png',
            'quoteBg' => 'assets/templates/cubit/quote-bg.jpg',
            'bentoProjects' => 'assets/templates/cubit/versova.jpg',
            'bentoServices' => 'assets/templates/cubit/home-1.jpg',
            'bentoStudio' => 'assets/templates/cubit/studio.jpg',
        ],
        'pdfs' => [
            'portfolio' => '',
        ],
        'visibility' => [
            'logo' => true,
            'social' => true,
            'buttons' => true,
            'stats' => true,
            'projects' => true,
            'services' => true,
            'about' => true,
            'testimonials' => true,
            'pdfs' => true,
            'contact' => true,
            'enquiryForm' => true,
        ],
    ];
}

function build_candid_template_json(): array
{
    return [
        'schemaVersion' => '2.0',
        'templateKey' => 'candid',
        'template' => [
            'key' => 'candid',
            'name' => 'Candid Digital',
            'category' => 'Business Services',
            'version' => '1.0',
        ],
        'meta' => [
            'title' => 'Candid Digital | AI-powered marketing, presence & lead tools',
            'description' => 'Digital card for Candid Digital: marketing that reports itself, leads that capture themselves, and a presence that manages itself.',
            'ogImage' => 'assets/templates/candid/candid-logo.png',
            'themeColorLight' => '#000000',
            'themeColorDark' => '#32B47C',
            'faviconIco' => 'favicon.ico',
        ],
        'theme' => [
            'primaryColor' => '#32B47C',
            'secondaryColor' => '#6CC39C',
            'backgroundColor' => '#000000',
            'surfaceColor' => '#141418',
            'textColor' => '#FFFFFF',
            'buttonTextColor' => '#052E16',
        ],
        'profile' => [
            'name' => 'Candid Digital',
            'designation' => 'Marketing · Presence · Leads',
            'tagline' => 'Grow your business with tools built for results.',
            'location' => 'AI-powered business tools',
        ],
        'buttons' => [
            'saveContactLabel' => 'Save Contact',
            'secondaryLabel' => 'Get Started',
        ],
        'stats' => [
            ['value' => '3', 'label' => 'Services'],
            ['value' => '2', 'label' => 'Live tools'],
            ['value' => '40h', 'label' => 'Hrs saved / mo'],
        ],
        'services' => [
            [
                'id' => 'marketing',
                'num' => '01',
                'title' => 'Marketing',
                'shortDesc' => 'Reports that build themselves',
                'desc' => 'Know what is working across SEO, search, and ads without pulling reports by hand every week. Automated, client-ready insights.',
                'price' => 'Reporting · Live',
                'image' => 'assets/templates/candid/candid-reporting.svg',
                'badge' => 'Marketing',
            ],
            [
                'id' => 'presence',
                'num' => '02',
                'title' => 'Presence',
                'shortDesc' => 'Your Business Profile on autopilot',
                'desc' => 'Stay visible and responsive everywhere customers find you online. Manage your Business Profile on autopilot: reviews, posts, everything.',
                'price' => 'Maps Presence · Soon',
                'image' => 'assets/templates/candid/candid-maps.svg',
                'badge' => 'Presence',
            ],
            [
                'id' => 'leads',
                'num' => '03',
                'title' => 'Leads',
                'shortDesc' => 'Every contact, followed up automatically',
                'desc' => 'Turn every new contact, even a business card from a trade show, into an automatic follow-up, saved to Drive and logged in your CRM.',
                'price' => 'CandidAI Scanner · Live',
                'image' => 'assets/templates/candid/candid-scanner.svg',
                'badge' => 'Leads',
            ],
        ],
        'projects' => [
            [
                'id' => 'reporting',
                'title' => 'Reporting',
                'location' => 'Marketing',
                'category' => 'marketing',
                'tag' => 'Live Tool',
                'image' => 'assets/templates/candid/candid-reporting.svg',
            ],
            [
                'id' => 'scanner',
                'title' => 'CandidAI Scanner',
                'location' => 'Leads',
                'category' => 'leads',
                'tag' => 'Live Tool',
                'image' => 'assets/templates/candid/candid-scanner.svg',
            ],
            [
                'id' => 'maps',
                'title' => 'Business Profile Autopilot',
                'location' => 'Presence',
                'category' => 'presence',
                'tag' => 'Coming Soon',
                'image' => 'assets/templates/candid/candid-maps.svg',
            ],
        ],
        'about' => [
            'eyebrow' => 'Why Candid',
            'title' => 'Works while you don’t',
            'quote' => 'Marketing that reports itself. Leads that capture themselves. A presence that manages itself.',
            'bio' => 'Candid Digital is a growing suite of AI-powered tools that works while you don’t — with secure Google OAuth and privacy-first data.',
            'process' => [
                ['title' => 'Connect', 'caption' => 'Sign in once with Google'],
                ['title' => 'Turn on', 'caption' => 'Only the access it needs'],
                ['title' => 'Relax', 'caption' => 'Works while you don’t'],
            ],
            'facts' => [
                'headquarters' => 'Secure Google OAuth',
                'experience' => '40h saved per month',
                'workshop' => 'Zero manual reports',
                'execution' => 'Privacy-first data',
            ],
        ],
        'contact' => [
            'phone' => '+91 89769 98695',
            'whatsapp' => '+918976998695',
            'whatsappMessage' => 'Hi Candid Digital, I’d like to know more about your tools.',
            'email' => '',
            'website' => 'https://candiddigital.in',
        ],
        'social' => [
            'instagram' => '',
            'linkedin' => '',
            'youtube' => '',
        ],
        'form' => [
            'title' => 'Send us a message',
            'subtitle' => 'We’ll follow up on WhatsApp or by phone.',
            'submitText' => 'Get Started',
            'successMessage' => 'Thanks! We will connect with you shortly.',
            'interests' => ['Marketing Reporting', 'Business Presence', 'CandidAI Scanner'],
        ],
        'images' => [
            'logo' => 'assets/templates/candid/candid-logo.png',
            'aboutHero' => 'assets/templates/candid/candid-why.svg',
            'bentoTools' => 'assets/templates/candid/candid-reporting.svg',
            'bentoServices' => 'assets/templates/candid/candid-scanner.svg',
        ],
        'pdfs' => [
            'brochure' => '',
        ],
        'visibility' => [
            'logo' => true,
            'social' => true,
            'buttons' => true,
            'stats' => true,
            'projects' => true,
            'services' => true,
            'about' => true,
            'pdfs' => true,
            'contact' => true,
            'enquiryForm' => true,
        ],
    ];
}

function sync_three_reference_templates(PDO $pdo, ?int $adminId = null): void
{
    $targets = [
        [
            'key' => 'candid',
            'name' => 'Candid Digital',
            'category' => 'Business Services',
            'thumb' => 'assets/templates/candid/candid-logo.png',
            'notes' => 'Reference template from candidDigital-card',
            'builder' => 'build_candid_template_json',
            'legacy_names' => ['Candid Digital Dark SaaS', 'Candid Digital'],
        ],
        [
            'key' => 'stelanore',
            'name' => 'Stelanore',
            'category' => 'Beauty & Wellness',
            'thumb' => 'stelanore-card/photos/logo.png',
            'notes' => 'Reference template from stelanore-card',
            'builder' => 'build_stelanore_template_json',
            'legacy_names' => ['Stelanore Luxury Multi-View', 'Stelanore'],
        ],
        [
            'key' => 'cubit',
            'name' => 'Cubit',
            'category' => 'Real Estate',
            'thumb' => 'assets/templates/cubit/logo.png',
            'notes' => 'Reference template from cubit-card',
            'builder' => 'build_cubit_template_json',
            'legacy_names' => ['Cubit Homes Architectural Studio', 'Cubit'],
        ],
    ];

    $keepIds = [];
    $stelanoreKeepId = null;

    foreach ($targets as $t) {
        $cfg = ($t['builder'])();
        $cfgJson = json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $placeholders = implode(',', array_fill(0, count($t['legacy_names']), '?'));
        $stmt = $pdo->prepare("SELECT id, name FROM templates WHERE name IN ($placeholders) ORDER BY id ASC LIMIT 1");
        $stmt->execute($t['legacy_names']);
        $existing = $stmt->fetch();

        if ($existing) {
            $tplId = (int)$existing['id'];
            $pdo->prepare('UPDATE templates SET name = ?, category = ?, thumbnail_url = ?, current_version = ?, status = ? WHERE id = ?')
                ->execute([$t['name'], $t['category'], $t['thumb'], '1.0', 'active', $tplId]);
            $vStmt = $pdo->prepare('SELECT id, config_json FROM template_versions WHERE template_id = ? ORDER BY id DESC LIMIT 1');
            $vStmt->execute([$tplId]);
            $latestVer = $vStmt->fetch();
            if ($latestVer) {
                $decoded = json_decode((string)$latestVer['config_json'], true);
                if (!is_array($decoded) || ($decoded['templateKey'] ?? '') !== $t['key'] || ($t['key'] !== 'stelanore' && ($decoded['schemaVersion'] ?? '1.0') !== '2.0')) {
                    $pdo->prepare('UPDATE template_versions SET schema_version = ?, config_json = ?, notes = ? WHERE id = ?')
                        ->execute([(string)($cfg['schemaVersion'] ?? '1.0'), $cfgJson, $t['notes'], (int)$latestVer['id']]);
                }
            } else {
                $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
                    ->execute([$tplId, '1.0', (string)($cfg['schemaVersion'] ?? '1.0'), $cfgJson, $t['notes'], $adminId]);
            }
        } else {
            $pdo->prepare('INSERT INTO templates (name, category, thumbnail_url, current_version, status) VALUES (?, ?, ?, ?, ?)')
                ->execute([$t['name'], $t['category'], $t['thumb'], '1.0', 'active']);
            $tplId = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)')
                ->execute([$tplId, '1.0', (string)($cfg['schemaVersion'] ?? '1.0'), $cfgJson, $t['notes'], $adminId]);
        }

        $keepIds[] = $tplId;
        if ($t['key'] === 'stelanore') {
            $stelanoreKeepId = $tplId;
        }
    }

    if ($keepIds) {
        $inKeep = implode(',', array_map('intval', $keepIds));
        if ($stelanoreKeepId) {
            $pdo->exec("UPDATE digital_cards SET template_id = {$stelanoreKeepId} WHERE template_id IS NOT NULL AND template_id NOT IN ({$inKeep}) AND draft_json LIKE '%sec_executives%'");
        }
        $pdo->exec("UPDATE digital_cards SET template_id = NULL WHERE template_id IS NOT NULL AND template_id NOT IN ({$inKeep})");
        $pdo->exec("DELETE FROM templates WHERE id NOT IN ({$inKeep})");
    }
}
function ensure_seeded(PDO $pdo): void
{
    $userCount = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($userCount > 0) {
        $adminId = (int)$pdo->query("SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1")->fetchColumn();
        sync_three_reference_templates($pdo, $adminId ?: null);
        return;
    }

    $pdo->beginTransaction();
    try {
        // 1. Users (Admin + Sample Client)
        $adminPass = password_hash('admin123', PASSWORD_BCRYPT);
        $clientPass = password_hash('client123', PASSWORD_BCRYPT);

        $stmtUser = $pdo->prepare('INSERT INTO users (email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?)');
        $stmtUser->execute(['admin@gmail.com', $adminPass, 'Platform Admin', 'admin', 'active']);
        $adminId = (int)$pdo->lastInsertId();

        $stmtUser->execute(['client@stelanore.com', $clientPass, 'Stelanore Team', 'client', 'active']);
        $clientUserId = (int)$pdo->lastInsertId();

        // 2. Platform Settings (using root favicon.ico and logo.png)
        $settings = [
            'platform_name' => 'CardCraft Studio',
            'platform_tagline' => 'Digital Card Generator & Management Platform',
            'logo_url' => 'logo.png',
            'favicon_url' => 'favicon.ico',
            'primary_color' => '#32B47C',
            'max_upload_mb' => '25',
            'allowed_image_types' => 'image/jpeg,image/png,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon',
            'allowed_doc_types' => 'application/pdf',
            'analytics_retention_days' => '365',
            'abandonment_inactivity_sec' => '45',
            'default_timezone' => 'Asia/Kolkata',
        ];
        $stmtSet = $pdo->prepare('INSERT INTO platform_settings (setting_key, setting_value) VALUES (?, ?)');
        foreach ($settings as $k => $v) {
            $stmtSet->execute([$k, $v]);
        }

        // 3. Master Templates (Candid Digital, Stelanore, Cubit)
        $stelanoreTpl = build_stelanore_template_json();
        $stmtTpl = $pdo->prepare('INSERT INTO templates (name, category, thumbnail_url, current_version, status) VALUES (?, ?, ?, ?, ?)');
        $stmtTpl->execute(['Stelanore', 'Beauty & Wellness', 'stelanore-card/photos/logo.png', '1.0', 'active']);
        $tpl1Id = (int)$pdo->lastInsertId();

        $stmtTv = $pdo->prepare('INSERT INTO template_versions (template_id, version, schema_version, config_json, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)');
        $stmtTv->execute([$tpl1Id, '1.0', '1.0', json_encode($stelanoreTpl, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), 'Reference template from stelanore-card', $adminId]);
        sync_three_reference_templates($pdo, $adminId);

        // 4. First Client: Stelanore Global Ventures
        $stmtClient = $pdo->prepare('INSERT INTO clients (name, category, logo_url, contact_person, email, phone, website, address, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmtClient->execute([
            'Stelanore Stela Care',
            'Beauty & Wellness',
            'stelanore-card/photos/logo.png',
            'Asha Agarwal',
            'contact@stelanore.com',
            '+91 98676 24097',
            'https://stelanore.com/',
            'Cyber One (Green Scape), 1404, 14th Floor, Sector 30A, Vashi, Navi Mumbai – 400703, Maharashtra, India',
            'Primary reference client migrated from manual digital card.',
            'active',
        ]);
        $clientId = (int)$pdo->lastInsertId();

        $pdo->prepare('INSERT INTO client_users (client_id, user_id) VALUES (?, ?)')->execute([$clientId, $clientUserId]);
        $pdo->prepare('INSERT INTO client_permissions (client_id, can_edit_content, can_edit_design, can_upload_media, can_add_elements, can_delete_sections, can_publish, can_export_leads) VALUES (?, 1, 1, 1, 1, 0, 1, 1)')->execute([$clientId]);

        // 5. First Digital Card (Published)
        $cardJson = json_encode($stelanoreTpl, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $cardSettings = json_encode([
            'public' => true,
            'passwordProtected' => false,
            'passwordHash' => '',
            'trackAnalytics' => true,
            'trackAbandonment' => true,
            'customSlug' => 'stelanore-care',
        ], JSON_UNESCAPED_SLASHES);

        $stmtCard = $pdo->prepare('INSERT INTO digital_cards (client_id, template_id, name, slug, status, draft_json, published_json, settings_json, published_version) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmtCard->execute([$clientId, $tpl1Id, 'Stelanore Official Card', 'stelanore-care', 'published', $cardJson, $cardJson, $cardSettings, 1]);
        $cardId = (int)$pdo->lastInsertId();

        $pdo->prepare('INSERT INTO card_versions (card_id, version_number, config_json, settings_json, created_by) VALUES (?, 1, ?, ?, ?)')->execute([$cardId, $cardJson, $cardSettings, $adminId]);

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

if (PHP_SAPI === 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    $pdo = get_pdo();
    ensure_database_schema($pdo);
    ensure_seeded($pdo);
    echo "Database schema & seed completed successfully.\n";
}
