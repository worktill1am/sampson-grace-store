"use client";

import Link from "next/link";
import { useState } from "react";
import { whatsappUrl } from "@/lib/config";
import { OCCASIONS, PRODUCTS, type OccasionId } from "@/lib/products";
import { CheckSealIcon, CornerFlourish, OliveOrnament, WhatsAppIcon } from "./Icons";
import { ProductCard } from "./ProductCard";
import { useLang } from "./Providers";

const GIFT_GUIDE_TILES = [
  {
    title: "Christmas & Family",
    subtitle: "Festive Gift Boxes",
    href: "/products/christian-christmas-gifts",
    image: "/products/lifestyle-christmas-gifts-sm.webp",
    alt: "Deep red Christmas gift box with gold ribbon and star ornament",
  },
  {
    title: "Churches & Choirs",
    subtitle: "Fellowship Totes & Mugs",
    href: "/products/church-gifts",
    image: "/products/lifestyle-church-gifts-sm.webp",
    alt: "Church fellowship canvas tote and matching cream mugs",
  },
  {
    title: "Baptism & Gifts",
    subtitle: "Crosses & Bookmarks",
    href: "/products/christian-souvenirs",
    image: "/products/lifestyle-souvenirs-sm.webp",
    alt: "Olive-wood standing cross, leather bookmark, and gift box",
  },
  {
    title: "Morning Devotions",
    subtitle: "Scripture Coffee Mugs",
    href: "/products/printed-coffee-mug",
    image: "/products/lifestyle-mug-sm.webp",
    alt: "Cream ceramic coffee mug beside candle and leather book",
  },
];

export function HomeView() {
  const { t, l } = useLang();
  const [occasion, setOccasion] = useState<OccasionId>("all");

  const visibleProducts =
    occasion === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.occasions.includes(occasion));

  return (
    <div className="home-flow">
      {/* Section 1: Static Widescreen Candlelit Nativity Hero Banner */}
      <section className="hero-banner">
        <div className="hero-banner-media">
          <img
            src="/hero-nativity-banner.webp"
            alt="Candlelit Nativity scene with Mary, Joseph, baby Jesus in a manger, lamb, and donkey under a starry night sky"
            width={1376}
            height={768}
            fetchPriority="high"
          />
        </div>
        <div className="hero-banner-overlay">
          <div className="wrap">
            <div className="hero-banner-content">
              <p className="hero-banner-kicker">{t("blessings")}</p>
              <h1 className="hero-title tagline">{t("tagline")}</h1>
              <p className="hero-banner-lead">{t("intro")}</p>
              <div className="hero-btn-row">
                <Link href="/products" className="btn btn-terracotta">
                  Shop Christmas &amp; Gifts
                </Link>
                <a href={whatsappUrl()} className="btn btn-wa" target="_blank" rel="noreferrer">
                  <WhatsAppIcon size={14} />
                  <span>{t("chatWhatsApp")}</span>
                </a>
              </div>
              <p className="hero-banner-caption">{t("heroCaption")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Best Sellers & Custom Prints (House of Joppa Clean Boutique Grid) */}
      <section className="wrap" id="occasions">
        <div className="section-center-head">
          <span className="kicker">Our Best Sellers</span>
          <h2>Curated Christian Gifts &amp; Prints</h2>
        </div>

        <div className="occasion-strip" role="tablist" aria-label={t("occasionsTitle")}>
          {OCCASIONS.map((occ) => {
            const selected = occasion === occ.id;
            return (
              <button
                key={occ.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={selected ? "occasion-tab active" : "occasion-tab"}
                onClick={() => setOccasion(occ.id)}
              >
                {selected && <CheckSealIcon size={13} />}
                <span>{l(occ.label)}</span>
              </button>
            );
          })}
        </div>

        <div className="catalog-grid">
          {visibleProducts.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>

        <div className="section-cta-center">
          <Link href="/products" className="btn btn-outline-sharp">
            View All Gifts
          </Link>
        </div>
      </section>

      {/* Section 4: Christmas Gifts for Everyone on Your List (4-Column Square Gift Guide) */}
      <section className="wrap">
        <div className="section-center-head">
          <span className="kicker">Seasonal Gift Guide</span>
          <h2>Christmas Gifts for Everyone on Your List</h2>
          <p className="section-subtitle">
            Order early on WhatsApp for custom Christmas &amp; church fellowship delivery across Punjab.
          </p>
        </div>

        <div className="gift-guide-grid">
          {GIFT_GUIDE_TILES.map((tile) => (
            <Link key={tile.title} href={tile.href} className="gift-tile">
              <img src={tile.image} alt={tile.alt} width={480} height={480} loading="lazy" />
              <div className="tile-caption-overlay">
                <span className="tile-title">{tile.title}</span>
                <span className="tile-sub">{tile.subtitle}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 5: Inverted Cypress & Illuminated Gold Scripture Band */}
      <section className="wrap">
        <div className="verse-band">
          <CornerFlourish className="corner-mark corner-tl" />
          <CornerFlourish className="corner-mark corner-tr" />
          <CornerFlourish className="corner-mark corner-bl" />
          <CornerFlourish className="corner-mark corner-br" />
          <OliveOrnament size={58} className="ornament-rule" />
          <blockquote className="verse">“{t("verse")}”</blockquote>
          <p className="verse-ref">{t("verseRef")}</p>
        </div>
      </section>

      {/* Section 6: Editorial Workshop Story + Nativity Plate */}
      <section className="wrap story-split-section">
        <div className="story-split-grid">
          <div className="story-split-copy">
            <span className="kicker">Our Punjab Print Workshop</span>
            <h2>Crafted with Reverence, Confirmed Personally on WhatsApp</h2>
            <p className="story-body-p">
              <span className="story-brand-rubric">Sampson Grace Prints</span>
              {t("about1").replace(/^Sampson Grace Prints/, "")}
            </p>
            <p className="story-body-p">{t("about2")}</p>

            <ol className="story-steps">
              <li>
                <span className="ledger-numeral">I</span>
                <div>
                  <h3>{t("how1Title")}</h3>
                  <p>{t("how1")}</p>
                </div>
              </li>
              <li>
                <span className="ledger-numeral">II</span>
                <div>
                  <h3>{t("how2Title")}</h3>
                  <p>{t("how2")}</p>
                </div>
              </li>
              <li>
                <span className="ledger-numeral">III</span>
                <div>
                  <h3>{t("how3Title")}</h3>
                  <p>{t("how3")}</p>
                </div>
              </li>
            </ol>

            <div className="story-actions">
              <Link href="/about" className="btn btn-outline-sharp">
                Read Our Story
              </Link>
            </div>
          </div>

          <figure className="story-split-media">
            <div className="passpartout-frame">
              <img
                src="/hero-christmas.webp"
                alt="Christmas gift tabletop with red velvet ribbon parcels, cream mug, folded cotton tee, wooden cross, evergreens, and beeswax candle"
                width={1200}
                height={896}
                className="hero-img"
              />
            </div>
            <figcaption className="plate-caption">
              Hand-wrapped parcels, scripture mugs, tees &amp; gifts crafted to order
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
