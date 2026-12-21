# Prompt (LIVE transfer): Price color + Pricing Policy ("Comp value") + Sale badge for the uk-sadlamp live theme (Impact)

Use this to move the finished feature from the uk-sadlamp dev theme to the **live theme of the same store**.
Open Claude Code in an **empty new folder** (not the dev theme folder) and paste everything below the line.

---

Move the features below to my live theme without losing any live data. Ask me before every step that changes the store.

## Safety rules

- **Never push to the live theme directly.** Work on a duplicate, I preview it, then I publish.
- **Never push `config/settings_data.json` or `templates/*.json`**, and never push the whole folder. They hold live settings and content.
- **Don't replace live files with the dev versions.** Live files may have newer edits. Apply only the changes below on top of them.
- Don't commit or publish without asking me.

## Before the code

1. Run `shopify theme list` and show me the live theme name and ID.
2. Ask me to duplicate it: **Online Store > Themes > live theme > ... > Duplicate**. Wait for my OK.
3. Confirm the duplicate's ID with me, then run `shopify theme pull --theme <DUPLICATE_ID>`.
4. Run `git init` and commit the untouched copy, so every change can be reviewed with `git diff`.
5. Keep the regular price default `#1a1a1a` only if it matches the live theme's text color; otherwise use the live value. The sale price (`#FF0000`) is a design choice: keep it.

## After the code

1. Show me `git diff --stat`. After I approve, push only the changed files to the **duplicate**:
```
shopify theme push --theme <DUPLICATE_ID> --only assets/custom.css --only assets/custom.js --only config/settings_schema.json --only "locales/*.json" --only snippets/css-variables.liquid --only snippets/price-list.liquid --only snippets/product-badges.liquid --only snippets/product-info.liquid --only snippets/pricing-policy-modal.liquid
```
2. Give me the preview link and the "Final checks" list to test.
3. When I confirm, let me choose:
   - **A (recommended): publish the duplicate.** First check whether the live theme was edited after the duplicate was made. If yes, bring those edits over first, or use B.
   - **B: push the same files to the live theme.** Only if I say so clearly: same command with `--theme <LIVE_ID> --allow-live`.
4. Remind me, in the Theme Editor of the published theme:
   - **Pricing Policy > Enable Pricing Policy** is **on by default**, so the link shows right after publishing. Untick it to hide the feature.
   - Check **Pricing Policy > Content alignment**, **Colors > Product** (Sale badge) and **Colors > Price color**.
   - The red "Sale" badge replaces the "Save ..." badge right away (**Product card > Show "Sale" badge**).
   - Translate the popup subheading and content in **Translate & Adapt** if the store has more languages.
   - Keep the old theme for a few days.

---

You are working in a Shopify theme built on **Impact by Maestrooo** (v4.x). Implement the features below end to end, following this theme's own architecture:

- prices: snippet `price-list` with `<sale-price>` / `<compare-at-price>` elements. JS updates them on `variant:change`; they are **not** re-rendered.
- badges: snippet `product-badges` with `<on-sale-badge>`.
- popup: the theme's `DialogElement` class (`dialog-element` in `assets/theme.js`).
- CSS variables: `snippets/css-variables.liquid`. Fonts: `--heading-font-family`, `--text-font-family` (do not hardcode font families).

Do not change anything these features don't need. Keep each file's line endings. Do not commit.

## Design

- **Product page price** (`comp-value-price.svg`): bold 30px sale price, then an 18px crossed-out compare-at price (1px line) with `Comp value ⓘ` (12px text, 14px icon, 4px between them, in the compare-at price color) right under it, then a red **Sale** badge (53 x 31px, 5px corners, white 16px text). Gaps: 18px after the sale price, 7px before the badge. Sale price and badge are #FF0000, compare-at price and link #686868. All vertically centered. Without the link the compare-at price is 24px on desktop, 18px on mobile.
- **Popup** (`policy-modal.svg`): 25% black overlay; white card, max 508px wide, 25px corners, centered; heading "Pricing Policy" 25px in the heading font, **not** uppercase, with a 1px `#C0C0C0` divider under it; subheading "Comparable value" 16px bold; content 16px / 21px in `#6F6D6D`; full-width dark pill **"Got it"** button (`#242735`, 45px tall, white 17px bold) that closes the popup.
- **Show button** setting: when off, the button is gone and a black 16px X shows top right, in line with the heading. Only one of the two is ever rendered.
- **Text colors come from the store, never hardcoded:** popup heading and subheading use the store text color (**Colors > Text**, `--text-primary`); the "Comp value" link uses the store compare-at price color (**Colors > Price color > Compare-at price**, `--price-compare-color`).
- **Content alignment** setting for the popup content: **Left / Center / Right / Justify**. It must be a `select`: Shopify's built-in `text_alignment` type has no Justify.
- **Product cards:** keep the font sizes; apply the price colors; show the red Sale badge.

## Step 0: Inspect first

1. Confirm `theme_info.theme_name` is Impact in `config/settings_schema.json`.
2. Run `grep -rn "render 'price-list'" sections snippets`. Every snippet with a `{%- when 'price' -%}` product block needs Step 4 (some stores also have `product-info-ultra.liquid`).
3. Search for `enable_pricing_policy`, `pricing-policy`, `comp_value`, `sale_badge`. If something already exists, only add what is missing. Duplicate setting ids make Shopify reject the schema.
4. Find the stylesheet loaded after `theme.css` (`custom.css`) and the custom script (`custom.js`). If missing, create them and load them in `layout/theme.liquid`, the script after `theme.js`.
5. Look for custom CSS that sets price sizes or colors, such as `.text-on-sale { font-size: 32px !important }`, and make sure the new product page rules win.

## Step 1: Theme settings (`config/settings_schema.json`)

**Colors** group, at the end, after `product_primary_badge_background` (add the comma after it):
```json
      {
        "type": "color",
        "id": "sale_badge_background",
        "label": "Sale badge background",
        "default": "#FF0000"
      },
      {
        "type": "color",
        "id": "sale_badge_text",
        "label": "Sale badge text",
        "default": "#FFFFFF"
      },
      {
        "type": "header",
        "content": "Price color"
      },
      {
        "type": "color",
        "id": "colors_price_regular",
        "label": "Regular price",
        "info": "Used when a product is not on sale.",
        "default": "#1a1a1a"
      },
      {
        "type": "color",
        "id": "colors_price_sale",
        "label": "Sale price",
        "info": "Used for the discounted price when a product is on sale.",
        "default": "#FF0000"
      },
      {
        "type": "color",
        "id": "colors_price_compare",
        "label": "Compare-at price",
        "info": "Used for the crossed-out original price and the \"Comp value\" link.",
        "default": "#686868"
      }
```

**Product card** group, right after `show_discount`:
```json
      {
        "type": "checkbox",
        "id": "show_sale_badge",
        "label": "Show \"Sale\" badge",
        "info": "Shows a \"Sale\" badge on product pages and product cards, in place of the discount badge (\"Save ...\"). Colors: Theme settings > Colors > Product.",
        "default": true
      },
```

New group, before the **Cart** group:
```json
  {
    "name": "Pricing Policy",
    "settings": [
      {
        "type": "checkbox",
        "id": "enable_pricing_policy",
        "label": "Enable Pricing Policy",
        "info": "Shows a \"Comp value\" link with a popup under the price on product pages. Only appears when the product has a compare-at price.",
        "default": true
      },
      {
        "type": "text",
        "id": "pricing_policy_title",
        "label": "Popup heading",
        "info": "Leave blank to use the translated \"Pricing Policy\" text for each language.",
        "visible_if": "{{ settings.enable_pricing_policy }}"
      },
      {
        "type": "text",
        "id": "pricing_policy_subheading",
        "label": "Popup subheading",
        "info": "Shown under the heading. Leave blank to hide.",
        "default": "Comparable value",
        "visible_if": "{{ settings.enable_pricing_policy }}"
      },
      {
        "type": "richtext",
        "id": "pricing_policy_content",
        "label": "Popup content",
        "default": "<p>“Market Average / Comp. Value” refers to the price previously charged for this product on this website.</p><p>T&Cs apply.</p>",
        "visible_if": "{{ settings.enable_pricing_policy }}"
      },
      {
        "type": "select",
        "id": "pricing_policy_alignment",
        "label": "Content alignment",
        "info": "Aligns the popup content only. The heading and subheading stay left aligned.",
        "options": [
          {
            "value": "left",
            "label": "Left"
          },
          {
            "value": "center",
            "label": "Center"
          },
          {
            "value": "right",
            "label": "Right"
          },
          {
            "value": "justify",
            "label": "Justify"
          }
        ],
        "default": "left",
        "visible_if": "{{ settings.enable_pricing_policy }}"
      },
      {
        "type": "checkbox",
        "id": "pricing_policy_show_button",
        "label": "Show button",
        "info": "Shows a button at the bottom of the popup that closes it. When off, a close (X) icon shows at the top right instead.",
        "default": true,
        "visible_if": "{{ settings.enable_pricing_policy }}"
      },
      {
        "type": "text",
        "id": "pricing_policy_button_label",
        "label": "Button text",
        "info": "Clicking the button closes the popup. Leave blank to use the translated \"Got it\" text for each language.",
        "default": "Got it",
        "visible_if": "{{ settings.enable_pricing_policy and settings.pricing_policy_show_button }}"
      }
    ]
  },
```

## Step 2: CSS variables (`snippets/css-variables.liquid`)

In `:root`, right before `--star-color`:
```liquid
    --sale-badge-background: {{ settings.sale_badge_background | default: '#FF0000' }};
    --sale-badge-text: {{ settings.sale_badge_text | default: '#FFFFFF' }};

    /* Price colors (Theme settings > Colors > Price color) */
    --price-regular-color: {{ settings.colors_price_regular | default: '#1a1a1a' }};
    --price-sale-color: {{ settings.colors_price_sale | default: '#FF0000' }};
    --price-compare-color: {{ settings.colors_price_compare | default: '#686868' }};
```

## Step 3: "Comp value" link (`snippets/price-list.liquid`)

Add to the header comment, under `* alignment`:
```
* pricing_policy_id: optional id of the Pricing Policy popup (snippet "pricing-policy-modal"). When set (product page only),
  a "Comp value" link is shown under the compare-at price. It hides itself when the selected variant is not on sale.
```

In the **VARIANT CASE** only, replace the `<compare-at-price>...</compare-at-price>` element with this (same element, now in a wrapper with the link):
```liquid
    <span class="price-list__compare{% if pricing_policy_id != blank %} price-list__compare--has-comp-value{% endif %}">
      <compare-at-price {% if form_id %}form="{{ form_id }}"{% endif %} {% unless variant.compare_at_price > variant.price %}hidden{% endunless %} class="{{ compare_at_price_classes }}">
        <span class="sr-only">{{ 'product.price.regular_price' | t }}</span>

        {%- if settings.currency_code_enabled -%}
          {{- variant.compare_at_price | money_with_currency -}}
        {%- else -%}
          {{- variant.compare_at_price | money -}}
        {%- endif -%}
      </compare-at-price>

      {%- if pricing_policy_id != blank -%}
        <button type="button" class="pricing-policy__button" aria-controls="{{ pricing_policy_id }}" aria-haspopup="dialog" aria-expanded="false">
          {{- 'product.price.comp_value' | t -}}
          <svg class="pricing-policy__icon" aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.5"/>
            <path d="M8 7v4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="8" cy="4.75" r="0.9" fill="currentColor"/>
          </svg>
        </button>
      {%- endif -%}
    </span>
```
The link sits outside `<compare-at-price>`, so the theme JS never removes it. CSS hides it when the selected variant is not on sale.

## Step 4: Product page price block (`snippets/product-info.liquid`)

Directly after `{%- when 'price' -%}`:
```liquid
        {%- liquid
          comment
            Pricing Policy ("Comp value" link + popup): main product page only, and only when at least one variant has a
            compare-at price. The link hides itself for variants that are not on sale (see snippet "price-list").
          endcomment
          assign pricing_policy_id = ''
          if settings.enable_pricing_policy and update_url
            for pricing_variant in product.variants
              if pricing_variant.compare_at_price > pricing_variant.price
                assign pricing_policy_id = 'PricingPolicy-' | append: section.id
                break
              endif
            endfor
          endif
        -%}
```

Add `, pricing_policy_id: pricing_policy_id` to the `render 'price-list'` call of this block. Keep the `product-badges` call with `types: 'sold_out, discount'`; add it after the price list if it is missing.

At the end of `<div class="product-info__price">`, just before its closing `</div>`:
```liquid
          {%- if pricing_policy_id != blank -%}
            {%- render 'pricing-policy-modal', id: pricing_policy_id -%}
          {%- endif -%}
```

`update_url` is true only on the main product page, so the home page Featured product section gets no link.

## Step 5: Sale badge (`snippets/product-badges.liquid`)

Replace these two lines:
```liquid
      {%- when 'discount' -%}
        {%- if settings.show_discount -%}
```
with the block below. The rest of the old discount code stays as it is and is used when "Show Sale badge" is off:
```liquid
      {%- when 'discount' -%}
        {%- if settings.show_sale_badge -%}
          {%- comment -%}
          "Sale" badge (Theme settings > Product card > Show "Sale" badge), shown in place of the discount badge. On the product
          page (form_id set) it follows the selected variant: without a discount-mode attribute, the theme's <on-sale-badge>
          element only toggles its visibility and keeps the text. On cards it follows the price shown on the card.
          {%- endcomment -%}
          {%- assign sale_badge_variant = variant -%}

          {%- if form_id == blank and product.price_varies -%}
            {%- assign sale_badge_variant = product.variants | sort: 'price' | first -%}
          {%- endif -%}

          {%- assign show_sale_badge = false -%}

          {%- if variant.available and sale_badge_variant.compare_at_price > sale_badge_variant.price -%}
            {%- assign show_sale_badge = true -%}
          {%- endif -%}

          {%- if form_id != blank or show_sale_badge -%}
            <on-sale-badge {% unless show_sale_badge %}hidden{% endunless %} {% if form_id != blank %}form="{{ form_id }}"{% endif %} class="badge badge--sale">
              {{- 'product.general.sale_badge' | t -}}
            </on-sale-badge>
          {%- endif -%}
        {%- elsif settings.show_discount -%}
```

## Step 6: Popup (new file `snippets/pricing-policy-modal.liquid`)

```liquid
{%- comment -%}
----------------------------------------------------------------------------------------------------------------------
PRICING POLICY POPUP ("Comp value")
----------------------------------------------------------------------------------------------------------------------

Popup opened by the "Comp value" link under the compare-at price on the product page (see snippet "price-list",
parameter "pricing_policy_id"). Content comes from Theme settings > Pricing Policy.

It uses the theme's own dialog system: <pricing-policy-modal> extends the theme's DialogElement (assets/custom.js),
so it gets the same focus trap, Esc to close, scroll lock and [aria-controls] toggles as the other theme dialogs.

Only one close control is rendered: the button ("Show button" on) or the X icon ("Show button" off).

********************************************
Supported variables
********************************************

* id: the popup id (must match the "pricing_policy_id" passed to the "price-list" snippet)
{%- endcomment -%}

{%- liquid
  assign pricing_policy_title = settings.pricing_policy_title
  if pricing_policy_title == blank
    assign pricing_policy_title = 'product.price.pricing_policy' | t
  endif

  assign pricing_policy_button_label = settings.pricing_policy_button_label
  if pricing_policy_button_label == blank
    assign pricing_policy_button_label = 'product.price.pricing_policy_close' | t
  endif
-%}

<pricing-policy-modal id="{{ id }}" class="pricing-policy-modal" aria-label="{{ pricing_policy_title | escape }}" tabindex="-1" inert>
  <div class="pricing-policy-modal__overlay" data-pricing-policy-close></div>

  <div class="pricing-policy-modal__content{% unless settings.pricing_policy_show_button %} pricing-policy-modal__content--has-icon{% endunless %}">
    {%- unless settings.pricing_policy_show_button -%}
      <button type="button" class="pricing-policy-modal__close-icon" data-pricing-policy-close aria-label="{{ 'general.accessibility.close' | t | escape }}">
        <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 45 45" fill="none">
          <path d="M3.75 3.75L41.25 41.25M41.25 3.75L3.75 41.25" stroke="currentColor" stroke-width="7.5" stroke-linecap="round"/>
        </svg>
      </button>
    {%- endunless -%}

    <p class="pricing-policy-modal__heading">{{ pricing_policy_title | escape }}</p>

    {%- if settings.pricing_policy_subheading != blank -%}
      <p class="pricing-policy-modal__subheading">{{ settings.pricing_policy_subheading | escape }}</p>
    {%- endif -%}

    {%- if settings.pricing_policy_content != blank -%}
      <div class="pricing-policy-modal__text pricing-policy-modal__text--{{ settings.pricing_policy_alignment | default: 'left' }}">
        {{- settings.pricing_policy_content -}}
      </div>
    {%- endif -%}

    {%- if settings.pricing_policy_show_button -%}
      <button type="button" class="pricing-policy-modal__close-button" data-pricing-policy-close>{{ pricing_policy_button_label | escape }}</button>
    {%- endif -%}
  </div>
</pricing-policy-modal>
```

## Step 7: Popup JS (`assets/custom.js`)

Add it **before** any `$(document).ready(...)` code, so a jQuery error there can't stop it:
```js
/*
 * Pricing Policy popup ("Comp value" link on the product page, snippet "pricing-policy-modal").
 * Extends the theme's own DialogElement (theme.js), so it gets the theme's focus trap, Esc key, scroll lock and
 * [aria-controls] open/close toggles. Only adds: centered layout with CSS transition, overlay/close-button clicks.
 */
(function () {
  if (!window.customElements || window.customElements.get("pricing-policy-modal")) return;

  window.customElements.whenDefined("dialog-element").then(function () {
    if (window.customElements.get("pricing-policy-modal")) return;

    const DialogElement = window.customElements.get("dialog-element");
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;

    class PricingPolicyModal extends DialogElement {
      connectedCallback() {
        super.connectedCallback();
        this.setAttribute("aria-modal", "true");

        this.addEventListener("click", (event) => {
          if (event.target.closest("[data-pricing-policy-close]")) {
            event.preventDefault();
            this.hide();
          }
        }, { signal: this._abortController.signal });
      }

      get shouldLock() {
        return true;
      }

      /* Move to <body> while open so no transformed/sticky parent can clip the fixed popup */
      get shouldAppendToBody() {
        return true;
      }

      get initialFocus() {
        return this.querySelector("button[data-pricing-policy-close]") || this;
      }

      _showTransition() {
        return new Promise((resolve) => setTimeout(resolve, duration));
      }

      _hideTransition() {
        return new Promise((resolve) => setTimeout(resolve, duration));
      }
    }

    window.customElements.define("pricing-policy-modal", PricingPolicyModal);
  });
})();
```

## Step 8: CSS (end of `assets/custom.css`)

```css
/*
|----------------------------------------------------------------------
|       Price color + Pricing Policy ("Comp value") + Sale badge
|       Settings: Theme settings > Colors > Product / Price color,
|       Product card > Show "Sale" badge, Pricing Policy
|----------------------------------------------------------------------
*/

/* Price color (all price lists). "On sale" = a visible compare-at price */
.price-list sale-price {
  color: var(--price-regular-color);
}

.price-list sale-price.text-subdued {
  color: color-mix(in srgb, var(--price-regular-color) 70%, transparent);
}

.price-list:has(compare-at-price:not([hidden])) sale-price {
  color: var(--price-sale-color);
}

.price-list compare-at-price {
  color: var(--price-compare-color);
}

/* Compare-at wrapper: no effect on layout (quick buy, sticky bar...) unless it holds the "Comp value" link */
.price-list__compare {
  display: contents;
}

.price-list__compare--has-comp-value {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
}

.price-list__compare--has-comp-value:has(> compare-at-price[hidden]) {
  display: none;
}

/* "Comp value" link */
.pricing-policy__button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 2px 0 0;
  padding: 0;
  background: none;
  border: 0;
  cursor: pointer;
  font-family: var(--text-font-family);
  font-size: 0.75rem;
  font-weight: normal;
  line-height: 1;
  letter-spacing: 0;
  color: var(--price-compare-color); /* store color: Theme settings > Colors > Price color > Compare-at price */
}

.pricing-policy__button:hover {
  opacity: 0.75;
}

.pricing-policy__icon {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
}

/* Product page price (design comp-value-price.svg): big price | compare-at with "Comp value" under it | Sale badge */
.product-info__price .rating-with-text {
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-2) 0.4375rem; /* 7px before the badge */
}

.product-info__price .price-list--lg {
  align-items: center;
  column-gap: var(--spacing-4-5);
}

.product-info__price .price-list--lg sale-price {
  font-family: var(--text-font-family);
  font-size: 1.875rem !important; /* 30px; beats ".text-on-sale { font-size: 32px !important }" */
  font-weight: bold;
  line-height: 1;
  letter-spacing: 0;
}

.product-info__price .price-list--lg compare-at-price {
  font-family: var(--text-font-family);
  font-size: 1.5rem; /* 24px without the "Comp value" link */
  font-weight: normal;
  line-height: 1;
  letter-spacing: 0;
  text-decoration-thickness: 2px;
}

.product-info__price .price-list--lg .price-list__compare--has-comp-value compare-at-price {
  font-size: 1.125rem; /* 18px with the link under it */
  text-decoration-thickness: 1px;
}

@media screen and (max-width: 699px) {
  .product-info__price .price-list--lg compare-at-price {
    font-size: 1.125rem;
    text-decoration-thickness: 1px;
  }
}

/* Sale badge */
.badge.badge--sale {
  background: var(--sale-badge-background);
  color: var(--sale-badge-text);
  border-radius: 5px;
}

.badge.badge--sale[hidden] {
  display: none;
}

.product-info__price .product-info__badge-list {
  margin-inline-start: 0;
}

/* Product page: Sale and Sold out badges 53 x 31px, 16px text */
.product-info__price .product-info__badge-list .badge--sale,
.product-info__price .product-info__badge-list .badge--sold-out {
  justify-content: center;
  min-width: 3.3125rem;
  min-height: 1.9375rem;
  padding: 0.1875rem 0.625rem;
  border-radius: 5px;
  font-size: 1rem;
  line-height: 1.5625rem;
}

.product-card__badge-list .badge.badge--sale {
  padding: 0.25rem 0.5rem;
  font-size: var(--text-sm);
  line-height: 1.2;
}

/* Pricing Policy popup (design policy-modal.svg: white card, max 508px, 25px corners) */
.pricing-policy-modal {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 15px;
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s ease, visibility 0s linear 0.3s;
}

.pricing-policy-modal[open] {
  visibility: visible;
  opacity: 1;
  transition: opacity 0.3s ease, visibility 0s linear 0s;
}

.pricing-policy-modal__overlay {
  position: absolute;
  inset: 0;
  background: rgb(0 0 0 / 0.25);
}

.pricing-policy-modal__content {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 508px;
  max-height: calc(100vh - 40px);
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  padding: 28px 24px 26px;
  background: #ffffff;
  color: #000000;
  border-radius: 25px;
  font-family: var(--text-font-family);
  font-size: 16px;
  line-height: 21px;
  letter-spacing: 0;
  text-align: start;
  transform: translateY(20px) scale(0.97);
  transition: transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.pricing-policy-modal[open] .pricing-policy-modal__content {
  transform: none;
}

/* Heading (divider under it) and subheading: store text color (Theme settings > Colors > Text), always at the start */
.pricing-policy-modal .pricing-policy-modal__heading {
  margin: 0 0 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #c0c0c0;
  font-family: var(--heading-font-family);
  font-size: 25px;
  font-weight: var(--heading-font-weight);
  font-style: var(--heading-font-style);
  line-height: 30px;
  letter-spacing: 0;
  color: rgb(var(--text-primary));
}

.pricing-policy-modal .pricing-policy-modal__subheading {
  margin: 0 0 20px;
  font-weight: bold;
  line-height: inherit;
  color: rgb(var(--text-primary));
}

.pricing-policy-modal__text {
  color: #6f6d6d;
}

.pricing-policy-modal__text :is(p, ul, ol, li) {
  margin: 0;
  line-height: inherit;
}

.pricing-policy-modal .pricing-policy-modal__text > * + * {
  margin-block-start: 20px;
}

.pricing-policy-modal__text strong {
  font-weight: bold;
  color: inherit;
}

.pricing-policy-modal__text :is(ul, ol) {
  padding-inline-start: 20px;
  list-style: disc;
}

.pricing-policy-modal__text ol {
  list-style: decimal;
}

.pricing-policy-modal__text a {
  text-decoration: underline;
}

/* Theme settings > Pricing Policy > Content alignment (popup content only) */
.pricing-policy-modal__text--left {
  text-align: left;
}

.pricing-policy-modal__text--center {
  text-align: center;
}

.pricing-policy-modal__text--right {
  text-align: right;
}

.pricing-policy-modal__text--justify {
  text-align: justify;
}

/* "Got it" button ("Show button" on): full width dark pill */
.pricing-policy-modal__close-button {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 45px;
  margin: 20px 0 0;
  padding: 0 24px;
  background: #242735;
  color: #ffffff;
  border: 0;
  border-radius: 999px;
  font-family: var(--text-font-family);
  font-size: 17px;
  font-weight: bold;
  line-height: 1.2;
  letter-spacing: 0;
  text-align: center;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.pricing-policy-modal__close-button:hover {
  opacity: 0.88;
}

.pricing-policy-modal__close-button:focus-visible {
  box-shadow: 0 0 0 3px #ffffff, 0 0 0 5px #242735;
}

/* Close X ("Show button" off): 16px icon in line with the heading, 44px tap area */
.pricing-policy-modal__close-icon {
  position: absolute;
  top: 21px;
  inset-inline-end: 12px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  background: none;
  border: 0;
  border-radius: 50%;
  color: #000000;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.pricing-policy-modal__close-icon:hover {
  opacity: 0.6;
}

.pricing-policy-modal__close-icon:focus-visible {
  box-shadow: 0 0 0 2px currentColor;
}

/* Keep a long heading from running under the X (the divider stays full width) */
.pricing-policy-modal__content--has-icon .pricing-policy-modal__heading {
  padding-inline-end: 36px;
}

/* Stop the page shifting sideways when the scrollbar is hidden */
html {
  scrollbar-gutter: stable;
}

@media screen and (min-width: 750px) {
  .pricing-policy-modal {
    padding-inline: 30px;
  }

  .pricing-policy-modal__content {
    padding: 34px 33px 32px;
  }

  .pricing-policy-modal__close-icon {
    top: 27px;
    inset-inline-end: 21px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pricing-policy-modal,
  .pricing-policy-modal[open],
  .pricing-policy-modal__content {
    transition: none;
  }
}
```

## Step 9: Translations (`locales/*.json`, not `*.schema.json`)

Insert as text so the formatting stays the same:
- under `product.price`, after `from_price_html`: `comp_value`, `pricing_policy`, `pricing_policy_close`
- under `product.general`, after `on_sale_badge`: `sale_badge`

Translate the four strings for any storefront locale not in this table. Skip small override files without a `product` section.

| Locale | comp_value | pricing_policy | pricing_policy_close | sale_badge |
|---|---|---|---|---|
| ar | القيمة المرجعية | سياسة التسعير | حسنًا | تخفيض |
| cs | Srovnávací hodnota | Cenová politika | Rozumím | Výprodej |
| da | Sammenligningsværdi | Prispolitik | Forstået | Udsalg |
| de | Vergleichswert | Preisrichtlinie | Verstanden | Sale |
| el | Συγκριτική αξία | Πολιτική τιμών | Κατάλαβα | Έκπτωση |
| en.default | Comp value | Pricing Policy | Got it | Sale |
| es | Valor comparativo | Política de precios | Entendido | Oferta |
| fi | Vertailuarvo | Hinnoittelukäytäntö | Selvä | Ale |
| fr | Valeur comparative | Politique tarifaire | Compris | Promo |
| he | ערך להשוואה | מדיניות תמחור | הבנתי | מבצע |
| it | Valore comparativo | Politica dei prezzi | Ho capito | Saldi |
| ja | 比較価格 | 価格ポリシー | 了解しました | セール |
| ko | 비교 가격 | 가격 정책 | 확인 | 세일 |
| lt | Palyginamoji vertė | Kainodaros politika | Supratau | Išpardavimas |
| lv | Salīdzināmā vērtība | Cenu politika | Sapratu | Izpārdošana |
| nb | Sammenligningsverdi | Prispolicy | Skjønner | Salg |
| nl | Vergelijkingswaarde | Prijsbeleid | Begrepen | Sale |
| pl | Wartość porównawcza | Polityka cenowa | Rozumiem | Wyprzedaż |
| pt-BR | Valor comparativo | Política de preços | Entendi | Promoção |
| ro | Valoare comparativă | Politica de prețuri | Am înțeles | Reducere |
| ru | Сравнительная стоимость | Ценовая политика | Понятно | Распродажа |
| sk | Porovnávacia hodnota | Cenová politika | Rozumiem | Výpredaj |
| sl | Primerjalna vrednost | Cenovna politika | Razumem | Razprodaja |
| sv | Jämförelsevärde | Prispolicy | Uppfattat | Rea |
| tr | Karşılaştırma değeri | Fiyatlandırma politikası | Anladım | İndirim |
| uk | Порівняльна вартість | Цінова політика | Зрозуміло | Розпродаж |
| zh-CN | 参考价值 | 定价政策 | 知道了 | 促销 |
| zh-TW | 參考價值 | 定價政策 | 知道了 | 特價 |

## Final checks

- All touched JSON files parse and `shopify theme check` shows no new errors.
- Fresh install: Enable Pricing Policy is ticked.
- Enable Pricing Policy off: no link and no `<pricing-policy-modal>` in the page.
- On, with a compare-at price: link shows under the compare-at price. Switch to a variant without one: compare-at price, link and Sale badge disappear, and come back on a sale variant.
- Popup opens centered; the button (or the X), overlay click and Esc close it; the page behind doesn't scroll or shift sideways.
- Show button on (default): button, no X. Off: X, no button, and the Button text field is hidden in the editor.
- Button text blank: translated "Got it".
- Change **Colors > Text**: popup heading and subheading follow. Change **Colors > Price color > Compare-at price**: the "Comp value" link follows.
- Content alignment: Left, Center, Right and Justify change only the popup content. Heading and subheading don't move.
- Blank heading: translated "Pricing Policy". Blank subheading: hidden.
- Product cards show the Sale badge; "Show Sale badge" off brings the old "Save ..." badge back.
- Check mobile.
- Give me a short summary and the exact list of changed files.
