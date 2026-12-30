<?php
declare(strict_types=1);

/**
 * Template-Specific Dynamic Configuration Schemas & Strict Backend Locking
 *
 * Core Principle:
 *   Customizable content and branding, but locked design and structure.
 *   Only three master templates exist: candid, stelanore, cubit.
 */

function get_template_key_from_config(?array $config, ?string $templateName = null): string
{
    $key = strtolower(trim((string)($config['templateKey'] ?? $config['template']['key'] ?? '')));
    if (in_array($key, ['candid', 'stelanore', 'cubit'], true)) {
        return $key;
    }
    $name = strtolower(trim((string)($config['template']['name'] ?? $templateName ?? '')));
    if (str_contains($name, 'candid')) return 'candid';
    if (str_contains($name, 'cubit')) return 'cubit';
    return 'stelanore';
}

function get_template_schema(string $templateKey): array
{
    $schemas = [
        'candid' => [
            'key' => 'candid',
            'name' => 'Candid Digital',
            'category' => 'Business Services',
            'description' => 'Dark SaaS card with emerald accents, 4-tab view switcher, tools carousel, and enquiry form.',
            'colors' => [
                ['key' => 'primaryColor', 'label' => 'Primary Accent', 'default' => '#32B47C'],
                ['key' => 'secondaryColor', 'label' => 'Secondary Accent', 'default' => '#6CC39C'],
                ['key' => 'backgroundColor', 'label' => 'Background Colour', 'default' => '#000000'],
                ['key' => 'surfaceColor', 'label' => 'Card Surface', 'default' => '#141418'],
                ['key' => 'textColor', 'label' => 'Text Colour', 'default' => '#FFFFFF'],
                ['key' => 'buttonTextColor', 'label' => 'Primary Button Text', 'default' => '#052E16'],
            ],
            'textFields' => [
                ['group' => 'Brand & Hero', 'path' => 'profile.name', 'label' => 'Company / Brand Name', 'type' => 'text'],
                ['group' => 'Brand & Hero', 'path' => 'profile.designation', 'label' => 'Designation / Subtitle', 'type' => 'text'],
                ['group' => 'Brand & Hero', 'path' => 'profile.tagline', 'label' => 'Hero Tagline', 'type' => 'textarea'],
                ['group' => 'Brand & Hero', 'path' => 'profile.location', 'label' => 'Location / Sub-label', 'type' => 'text'],
                ['group' => 'Buttons & CTAs', 'path' => 'buttons.saveContactLabel', 'label' => 'Primary Button Label', 'type' => 'text'],
                ['group' => 'Buttons & CTAs', 'path' => 'buttons.secondaryLabel', 'label' => 'Secondary Button Label', 'type' => 'text'],
                ['group' => 'About & Process', 'path' => 'about.eyebrow', 'label' => 'About Eyebrow', 'type' => 'text'],
                ['group' => 'About & Process', 'path' => 'about.title', 'label' => 'About Heading', 'type' => 'text'],
                ['group' => 'About & Process', 'path' => 'about.quote', 'label' => 'Highlight Quote', 'type' => 'textarea'],
                ['group' => 'About & Process', 'path' => 'about.bio', 'label' => 'About Description', 'type' => 'textarea'],
                ['group' => 'Contact & Social', 'path' => 'contact.phone', 'label' => 'Phone Number', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'contact.whatsapp', 'label' => 'WhatsApp Number', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'contact.email', 'label' => 'Email Address', 'type' => 'email'],
                ['group' => 'Contact & Social', 'path' => 'contact.website', 'label' => 'Website URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.instagram', 'label' => 'Instagram URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.linkedin', 'label' => 'LinkedIn URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.youtube', 'label' => 'YouTube URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'form.title', 'label' => 'Enquiry Form Heading', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'form.subtitle', 'label' => 'Enquiry Form Subtitle', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'form.submitText', 'label' => 'Submit Button Label', 'type' => 'text'],
            ],
            'images' => [
                ['path' => 'images.logo', 'label' => 'Company Logo', 'hint' => 'Square or horizontal logo (PNG/SVG/WebP)', 'default' => 'assets/templates/candid/candid-logo.png'],
                ['path' => 'images.aboutHero', 'label' => 'About / Quote Image', 'hint' => 'Banner visual for Why Candid section', 'default' => 'assets/templates/candid/candid-why.svg'],
                ['path' => 'images.bentoTools', 'label' => 'Tools Tile Image', 'hint' => 'Background graphic for Tools bento tile', 'default' => 'assets/templates/candid/candid-reporting.svg'],
                ['path' => 'images.bentoServices', 'label' => 'Services Tile Image', 'hint' => 'Background graphic for Services bento tile', 'default' => 'assets/templates/candid/candid-scanner.svg'],
            ],
            'pdfs' => [
                ['path' => 'pdfs.brochure', 'label' => 'Product Deck / Brochure (PDF)', 'hint' => 'Optional downloadable PDF shown in Services & Downloads'],
            ],
            'visibility' => [
                ['key' => 'logo', 'label' => 'Company Logo'],
                ['key' => 'social', 'label' => 'Social Media Row'],
                ['key' => 'buttons', 'label' => 'Hero Action Buttons'],
                ['key' => 'stats', 'label' => 'Stats Strip'],
                ['key' => 'projects', 'label' => 'Tools / Projects Section'],
                ['key' => 'services', 'label' => 'Services Section'],
                ['key' => 'about', 'label' => 'About / Why Candid Section'],
                ['key' => 'pdfs', 'label' => 'PDF Documents'],
                ['key' => 'contact', 'label' => 'Contact & Direct Actions'],
                ['key' => 'enquiryForm', 'label' => 'Enquiry Form'],
            ],
            'locked' => ['layout', 'fonts', 'spacing', 'borders', 'shadows', 'animations', 'breakpoints'],
        ],

        'cubit' => [
            'key' => 'cubit',
            'name' => 'Cubit',
            'category' => 'Real Estate',
            'description' => 'Warm architectural terracotta & ivory card with Cormorant Garamond headings, marquee, portfolio, and consultation booking.',
            'colors' => [
                ['key' => 'primaryColor', 'label' => 'Terracotta Accent', 'default' => '#BD6B43'],
                ['key' => 'secondaryColor', 'label' => 'Deep Ink / Secondary', 'default' => '#1D1A17'],
                ['key' => 'backgroundColor', 'label' => 'Canvas Background', 'default' => '#FBF8F4'],
                ['key' => 'surfaceColor', 'label' => 'Card Surface', 'default' => '#FFFFFF'],
                ['key' => 'textColor', 'label' => 'Text Colour', 'default' => '#17130F'],
                ['key' => 'buttonTextColor', 'label' => 'Primary Button Text', 'default' => '#FFFFFF'],
            ],
            'textFields' => [
                ['group' => 'Studio Profile', 'path' => 'profile.handle', 'label' => 'Topbar Handle', 'type' => 'text'],
                ['group' => 'Studio Profile', 'path' => 'profile.name', 'label' => 'Studio / Company Name', 'type' => 'text'],
                ['group' => 'Studio Profile', 'path' => 'profile.designation', 'label' => 'Designation / Specialty', 'type' => 'text'],
                ['group' => 'Studio Profile', 'path' => 'profile.tagline', 'label' => 'Manifesto / Tagline', 'type' => 'textarea'],
                ['group' => 'Studio Profile', 'path' => 'profile.location', 'label' => 'Location Label', 'type' => 'text'],
                ['group' => 'Buttons & CTAs', 'path' => 'buttons.saveContactLabel', 'label' => 'Primary Button Label', 'type' => 'text'],
                ['group' => 'Buttons & CTAs', 'path' => 'buttons.secondaryLabel', 'label' => 'Book Visit Button Label', 'type' => 'text'],
                ['group' => 'Buttons & CTAs', 'path' => 'buttons.appointmentUrl', 'label' => 'Booking / Appointment URL', 'type' => 'url'],
                ['group' => 'About & Studio', 'path' => 'about.quote', 'label' => 'Studio Philosophy Quote', 'type' => 'textarea'],
                ['group' => 'About & Studio', 'path' => 'about.attribution', 'label' => 'Quote Attribution', 'type' => 'text'],
                ['group' => 'About & Studio', 'path' => 'about.bio', 'label' => 'Studio Story', 'type' => 'textarea'],
                ['group' => 'Contact & Social', 'path' => 'contact.phone', 'label' => 'Phone Number', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'contact.whatsapp', 'label' => 'WhatsApp Number', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'contact.email', 'label' => 'Email Address', 'type' => 'email'],
                ['group' => 'Contact & Social', 'path' => 'contact.website', 'label' => 'Website URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'contact.address', 'label' => 'Studio Address', 'type' => 'textarea'],
                ['group' => 'Contact & Social', 'path' => 'contact.mapsUrl', 'label' => 'Google Maps URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.instagram', 'label' => 'Instagram URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.linkedin', 'label' => 'LinkedIn URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'social.youtube', 'label' => 'YouTube URL', 'type' => 'url'],
                ['group' => 'Contact & Social', 'path' => 'form.title', 'label' => 'Enquiry Form Heading', 'type' => 'text'],
                ['group' => 'Contact & Social', 'path' => 'form.submitText', 'label' => 'Submit Button Label', 'type' => 'text'],
            ],
            'images' => [
                ['path' => 'images.logo', 'label' => 'Studio Logo', 'hint' => 'Square or circular studio logo', 'default' => 'assets/templates/cubit/logo.png'],
                ['path' => 'images.quoteBg', 'label' => 'Studio Story Cover', 'hint' => 'Background photo behind studio quote', 'default' => 'assets/templates/cubit/quote-bg.jpg'],
                ['path' => 'images.bentoProjects', 'label' => 'Projects Tile Photo', 'hint' => 'Photo for Selected Projects tile', 'default' => 'assets/templates/cubit/versova.jpg'],
                ['path' => 'images.bentoServices', 'label' => 'Services Tile Photo', 'hint' => 'Photo for Services tile', 'default' => 'assets/templates/cubit/home-1.jpg'],
                ['path' => 'images.bentoStudio', 'label' => 'Studio Tile Photo', 'hint' => 'Photo for The Studio tile', 'default' => 'assets/templates/cubit/studio.jpg'],
            ],
            'pdfs' => [
                ['path' => 'pdfs.portfolio', 'label' => 'Architecture Portfolio / Brochure (PDF)', 'hint' => 'Optional downloadable PDF shown in Services & Studio'],
            ],
            'visibility' => [
                ['key' => 'logo', 'label' => 'Studio Logo'],
                ['key' => 'social', 'label' => 'Social Media Row'],
                ['key' => 'buttons', 'label' => 'Hero Action Buttons'],
                ['key' => 'stats', 'label' => 'Highlights Stats Strip'],
                ['key' => 'projects', 'label' => 'Selected Projects'],
                ['key' => 'services', 'label' => 'Services Section'],
                ['key' => 'about', 'label' => 'The Studio / About'],
                ['key' => 'testimonials', 'label' => 'Client Stories / Reviews'],
                ['key' => 'pdfs', 'label' => 'PDF Portfolio'],
                ['key' => 'contact', 'label' => 'Contact & Studio Address'],
                ['key' => 'enquiryForm', 'label' => 'Consultation Enquiry Form'],
            ],
            'locked' => ['layout', 'fonts', 'spacing', 'borders', 'shadows', 'animations', 'breakpoints'],
        ],

        'stelanore' => [
            'key' => 'stelanore',
            'name' => 'Stelanore',
            'category' => 'Beauty & Wellness',
            'description' => 'Luxury multi-view card with executive switcher, heritage stats, product brochure PDFs, and CRM enquiry form.',
            'colors' => [
                ['key' => 'primaryColor', 'label' => 'Primary Brand Ink', 'default' => '#00471D'],
                ['key' => 'secondaryColor', 'label' => 'Secondary Ink', 'default' => '#1E5C33'],
                ['key' => 'accentColor', 'label' => 'Accent / Button Fill', 'default' => '#D5EB89'],
                ['key' => 'backgroundColor', 'label' => 'Page Background', 'default' => '#FCE4EC'],
                ['key' => 'surfaceColor', 'label' => 'Card Surface', 'default' => '#FFFFFF'],
                ['key' => 'textColor', 'label' => 'Text Colour', 'default' => '#00471D'],
            ],
            'images' => [
                ['path' => 'heroLogo', 'label' => 'Brand Logo', 'hint' => 'Main logo in hero header', 'default' => 'stelanore-card/photos/logo.png'],
                ['path' => 'heroBg', 'label' => 'Hero Background Image', 'hint' => 'Botanical / header background', 'default' => 'stelanore-card/photos/hero-background-green.png'],
            ],
            'pdfs' => [
                ['path' => 'brochures', 'label' => 'Product Brochures & Catalogues (PDF)', 'hint' => 'Upload or replace brochure PDFs'],
            ],
            'visibility' => [
                ['key' => 'sec_hero', 'label' => 'Brand Hero Header'],
                ['key' => 'sec_executives', 'label' => 'Executive Switcher & Profile'],
                ['key' => 'sec_stats', 'label' => 'Trust & Heritage Stats'],
                ['key' => 'sec_bento', 'label' => 'Bento Navigation & Concierge'],
                ['key' => 'sec_brochures', 'label' => 'Brochures & Catalogues'],
                ['key' => 'sec_about', 'label' => 'About / Heritage'],
                ['key' => 'sec_contact', 'label' => 'Contact & Enquiry Form'],
            ],
            'locked' => ['layout', 'fonts', 'spacing', 'borders', 'shadows', 'animations', 'breakpoints'],
        ],
    ];

    return $schemas[$templateKey] ?? $schemas['stelanore'];
}

function sanitize_hex_color(mixed $val, string $fallback): string
{
    $str = strtoupper(trim((string)$val));
    if (preg_match('/^#[0-9A-F]{6}$/', $str) || preg_match('/^#[0-9A-F]{3}$/', $str)) {
        return $str;
    }
    return $fallback;
}

function sanitize_clean_text(mixed $val, string $fallback = ''): string
{
    if ($val === null) return $fallback;
    $str = (string)$val;
    $str = preg_replace('/<\s*script\b[^>]*>.*?<\/\s*script\s*>/is', '', $str) ?? '';
    $str = str_replace(['<?php', '<?='], '', $str);
    return trim($str);
}

function sanitize_asset_path(mixed $val, string $fallback = ''): string
{
    $str = trim((string)($val ?? ''));
    if ($str === '') return '';
    if (preg_match('/^(javascript|data|vbscript):/i', $str)) {
        return $fallback;
    }
    return $str;
}

/**
 * Strictly enforce template lock rules when saving a card's draft_json.
 * Only whitelisted colours, text, images, PDFs, links, and visibility toggles are accepted;
 * layout structure, fonts, spacing, borders, and element definitions remain locked to master.
 */
function sanitize_card_draft_against_template(array $incoming, array $masterConfig, ?array $existingDraft = null, ?array $perms = null): array
{
    $key = get_template_key_from_config($masterConfig);
    $schema = get_template_schema($key);

    $canEditContent = $perms === null || !empty($perms['can_edit_content']);
    $canEditDesign = $perms === null || !empty($perms['can_edit_design']);
    $canUploadMedia = $perms === null || !empty($perms['can_upload_media']);

    $base = $masterConfig;
    $prev = is_array($existingDraft) && !empty($existingDraft) ? $existingDraft : $masterConfig;

    // 1. Colours (strictly whitelisted per template schema)
    $allowedColorKeys = array_column($schema['colors'], 'key');
    $themeOut = $masterConfig['theme'] ?? [];
    foreach ($allowedColorKeys as $ck) {
        $prevVal = $prev['theme'][$ck] ?? ($masterConfig['theme'][$ck] ?? '#111827');
        if ($canEditDesign && isset($incoming['theme'][$ck])) {
            $themeOut[$ck] = sanitize_hex_color($incoming['theme'][$ck], (string)$prevVal);
        } else {
            $themeOut[$ck] = (string)$prevVal;
        }
    }
    $base['theme'] = $themeOut;

    // 2. Meta title/description only
    if (isset($masterConfig['meta'])) {
        $base['meta'] = $masterConfig['meta'];
        if ($canEditContent && isset($incoming['meta']['title'])) {
            $base['meta']['title'] = sanitize_clean_text($incoming['meta']['title'], (string)($masterConfig['meta']['title'] ?? ''));
        } elseif (isset($prev['meta']['title'])) {
            $base['meta']['title'] = (string)$prev['meta']['title'];
        }
        if ($canEditContent && isset($incoming['meta']['description'])) {
            $base['meta']['description'] = sanitize_clean_text($incoming['meta']['description'], (string)($masterConfig['meta']['description'] ?? ''));
        } elseif (isset($prev['meta']['description'])) {
            $base['meta']['description'] = (string)$prev['meta']['description'];
        }
    }

    // 3. Stelanore section-based schema vs Candid/Cubit structured schema
    if ($key === 'stelanore' && isset($masterConfig['layout']['sections'])) {
        $prevSectionsById = [];
        foreach (($prev['layout']['sections'] ?? []) as $ps) {
            if (!empty($ps['id'])) $prevSectionsById[$ps['id']] = $ps;
        }
        $incSectionsById = [];
        foreach (($incoming['layout']['sections'] ?? []) as $is) {
            if (!empty($is['id'])) $incSectionsById[$is['id']] = $is;
        }

        $outSections = [];
        foreach ($masterConfig['layout']['sections'] as $mSec) {
            $sid = $mSec['id'];
            $pSec = $prevSectionsById[$sid] ?? $mSec;
            $iSec = $incSectionsById[$sid] ?? [];

            $secOut = $mSec; // Lock layout, style, view, id, name
            $secOut['enabled'] = $canEditContent && array_key_exists('enabled', $iSec)
                ? (bool)$iSec['enabled']
                : (bool)($pSec['enabled'] ?? $mSec['enabled'] ?? true);

            $prevElsById = [];
            foreach (($pSec['elements'] ?? []) as $pe) {
                if (!empty($pe['id'])) $prevElsById[$pe['id']] = $pe;
            }
            $incElsById = [];
            foreach (($iSec['elements'] ?? []) as $ie) {
                if (!empty($ie['id'])) $incElsById[$ie['id']] = $ie;
            }

            $outEls = [];
            foreach (($mSec['elements'] ?? []) as $mEl) {
                $eid = $mEl['id'];
                $pEl = $prevElsById[$eid] ?? $mEl;
                $iEl = $incElsById[$eid] ?? [];

                $elOut = $mEl; // Lock type, style, order, responsive, tracking
                $elOut['enabled'] = $canEditContent && array_key_exists('enabled', $iEl)
                    ? (bool)$iEl['enabled']
                    : (bool)($pEl['enabled'] ?? $mEl['enabled'] ?? true);

                $elOut['content'] = sanitize_stelanore_element_content(
                    $mEl['type'],
                    $mEl['content'] ?? [],
                    $pEl['content'] ?? ($mEl['content'] ?? []),
                    $iEl['content'] ?? [],
                    $canEditContent,
                    $canUploadMedia
                );
                $outEls[] = $elOut;
            }
            $secOut['elements'] = $outEls;
            $outSections[] = $secOut;
        }
        $base['layout']['sections'] = $outSections;
        if ($canUploadMedia && isset($incoming['layout']['sections'][0]['style']['backgroundImage'])) {
            $bgImg = sanitize_asset_path($incoming['layout']['sections'][0]['style']['backgroundImage']);
            if ($bgImg !== '') {
                $base['layout']['sections'][0]['style']['backgroundImage'] = $bgImg;
            }
        } elseif (!empty($prev['layout']['sections'][0]['style']['backgroundImage'])) {
            $base['layout']['sections'][0]['style']['backgroundImage'] = $prev['layout']['sections'][0]['style']['backgroundImage'];
        }
        return $base;
    }

    // Structured schema (Candid Digital / Cubit)
    $structuredGroups = ['profile', 'buttons', 'about', 'contact', 'social', 'form', 'stats', 'services', 'projects', 'testimonials'];
    foreach ($structuredGroups as $grp) {
        $mVal = $masterConfig[$grp] ?? null;
        if ($mVal === null) continue;
        $pVal = $prev[$grp] ?? $mVal;
        $iVal = $incoming[$grp] ?? null;
        if ($canEditContent && $iVal !== null) {
            $base[$grp] = sanitize_recursive_content($iVal, $mVal);
        } else {
            $base[$grp] = $pVal;
        }
    }

    // Images & PDFs
    foreach (['images', 'pdfs'] as $mediaGrp) {
        $mMedia = $masterConfig[$mediaGrp] ?? [];
        $pMedia = $prev[$mediaGrp] ?? $mMedia;
        $iMedia = $incoming[$mediaGrp] ?? [];
        $outMedia = [];
        foreach ($mMedia as $mk => $mv) {
            if ($canUploadMedia && array_key_exists($mk, $iMedia)) {
                $outMedia[$mk] = sanitize_asset_path($iMedia[$mk], (string)$mv);
            } else {
                $outMedia[$mk] = (string)($pMedia[$mk] ?? $mv);
            }
        }
        $base[$mediaGrp] = $outMedia;
    }

    // Visibility toggles
    $mVis = $masterConfig['visibility'] ?? [];
    $pVis = $prev['visibility'] ?? $mVis;
    $iVis = $incoming['visibility'] ?? [];
    $outVis = [];
    foreach ($mVis as $vk => $vv) {
        if ($canEditContent && array_key_exists($vk, $iVis)) {
            $outVis[$vk] = (bool)$iVis[$vk];
        } else {
            $outVis[$vk] = (bool)($pVis[$vk] ?? $vv);
        }
    }
    $base['visibility'] = $outVis;

    return $base;
}

function sanitize_recursive_content(mixed $val, mixed $fallback): mixed
{
    if (is_array($val)) {
        $out = [];
        foreach ($val as $k => $v) {
            if (is_string($k) && preg_match('/^(style|layout|className|html|css|script)$/i', $k)) {
                continue;
            }
            $out[$k] = sanitize_recursive_content($v, is_array($fallback) ? ($fallback[$k] ?? '') : '');
        }
        return $out;
    }
    if (is_bool($val) || is_int($val) || is_float($val)) {
        return $val;
    }
    return sanitize_clean_text($val, is_string($fallback) ? $fallback : '');
}

function sanitize_stelanore_element_content(string $type, array $master, array $prev, array $inc, bool $canContent, bool $canMedia): array
{
    $out = $prev ?: $master;
    if ($canContent) {
        foreach ($master as $k => $mv) {
            if (!array_key_exists($k, $inc)) continue;
            if (in_array($k, ['src', 'avatar', 'photo', 'coverImg', 'pdfUrl'], true)) {
                if ($canMedia) {
                    $out[$k] = sanitize_asset_path($inc[$k], (string)$mv);
                }
            } else {
                $out[$k] = sanitize_recursive_content($inc[$k], $mv);
            }
        }
    }
    return $out;
}

/**
 * Migrate compatible content (brand name, tagline, contact, social, logo) when switching templates.
 */
function migrate_card_content_between_templates(array $oldDraft, array $newMaster): array
{
    $out = $newMaster;
    $oldKey = get_template_key_from_config($oldDraft);
    $newKey = get_template_key_from_config($newMaster);

    // Extract common fields from old draft
    $brandName = $oldDraft['profile']['name'] ?? $oldDraft['meta']['title'] ?? '';
    $tagline = $oldDraft['profile']['tagline'] ?? $oldDraft['meta']['description'] ?? '';
    $phone = $oldDraft['contact']['phone'] ?? '';
    $email = $oldDraft['contact']['email'] ?? '';
    $website = $oldDraft['contact']['website'] ?? '';
    $address = $oldDraft['contact']['address'] ?? '';

    if ($oldKey === 'stelanore' && isset($oldDraft['layout']['sections'])) {
        foreach ($oldDraft['layout']['sections'] as $sec) {
            foreach ($sec['elements'] ?? [] as $el) {
                if ($el['type'] === 'business_info') {
                    $brandName = $el['content']['company'] ?? $brandName;
                    $address = $el['content']['address'] ?? $address;
                } elseif ($el['type'] === 'executive_switcher' && !empty($el['content']['executives'][0])) {
                    $ex = $el['content']['executives'][0];
                    $phone = $ex['tel'] ?? $phone;
                    $email = $ex['email'] ?? $email;
                }
            }
        }
    }

    if ($newKey !== 'stelanore') {
        if ($brandName !== '') $out['profile']['name'] = $brandName;
        if ($tagline !== '') $out['profile']['tagline'] = $tagline;
        if ($phone !== '') $out['contact']['phone'] = $phone;
        if ($email !== '') $out['contact']['email'] = $email;
        if ($website !== '') $out['contact']['website'] = $website;
        if ($address !== '') $out['contact']['address'] = $address;
    }

    return $out;
}
