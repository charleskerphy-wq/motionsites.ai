"use client";

import { useEffect, useRef, useState } from "react";

const sceneUrl = process.env.NEXT_PUBLIC_DERILUM_SPLINE_SCENE_URL;

export function DerilumSplineShowcase() {
  const host = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = host.current;
    if (!node || reducedMotion || !sceneUrl) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "180px 0px", threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const showScene = Boolean(sceneUrl && inView && !reducedMotion && !failed);

  return (
    <section className="assetLibraryShowcase" ref={host} aria-labelledby="asset-library-title">
      <div className="assetLibraryIntro">
        <div className="eyebrow">THE DERILUM MATERIAL LANGUAGE</div>
        <h2 id="asset-library-title">A visual system with <span>its own gravity.</span></h2>
        <p>Four signature forms. One lighting language. A restrained palette of luminous lime, satin metal and deep botanical tones.</p>
        <div className="assetLibraryMeta"><span>04 SIGNATURE FORMS</span><i /> <span>SVG UI ICONS · 3D FOR EXPRESSION</span></div>
      </div>
      <div className="assetLibraryStage">
        {showScene ? (
          <iframe
            className="assetLibraryFrame"
            src={sceneUrl}
            title="Interactive Derilum 3D brand asset collection"
            loading="lazy"
            allow="fullscreen; autoplay"
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="assetLibraryFallback" role="img" aria-label="Static three-dimensional preview of the Lumen Orb, Orbit Ring, Facet Core and Signal Knot">
            <div className="assetObject assetOrb"><i /></div>
            <div className="assetObject assetRing"><i /></div>
            <div className="assetObject assetFacet"><i /></div>
            <div className="assetObject assetKnot"><i /></div>
            <div className="assetGround" />
          </div>
        )}
        <div className="assetLibraryLegend">
          <span><i className="legendDot" /> {showScene ? "INTERACTIVE 3D SCENE" : "STATIC 3D FALLBACK"}</span>
          <span>{reducedMotion ? "REDUCED MOTION" : sceneUrl ? "LAZY-LOADED" : "SCENE EXPORT PENDING"}</span>
        </div>
      </div>
      <div className="assetLibraryLabels" aria-label="Included 3D assets">
        <div><b>01 / LUMEN ORB</b><span>Luminous alloy</span></div>
        <div><b>02 / ORBIT RING</b><span>Satin titanium</span></div>
        <div><b>03 / FACET CORE</b><span>Moss ceramic</span></div>
        <div><b>04 / SIGNAL KNOT</b><span>Signal chrome</span></div>
      </div>
    </section>
  );
}
