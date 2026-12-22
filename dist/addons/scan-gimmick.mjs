/**
 * @file Scan gimmick for PlayCanvas
 * @version 1.0.0
 * @author Alexandre Martins
 * @license Apache-2.0
 */

import { Script } from 'playcanvas';

const DEFAULT_IMAGE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAVklEQVRYR+2WMQ4AIAgD4f+PVlzFYGSpw3UlQHOaBjexXLzfMJAIjFD1LB6q6q/9RwO3Jd1/s8ztszEAAQiQhBCAAARIQghA4E8C0rO8e3J3+4hiOYEJMwaAIT1kBDMAAAAASUVORK5CYII=';
const DEFAULT_OPACITY = 0.75;

/**
 * A scan gimmick for the HUD
 */
export class ARScanGimmick extends Script
{
    static scriptName = 'arScanGimmick';

    #image = /** @type {HTMLImageElement} */ ( null );
    #wantGizmos = false;
    #session = null;
    #opacity = DEFAULT_OPACITY;

    /**
     * Opacity
     * 
     * @attribute
     * @type {number}
     * @range [0,1]
     */
    get opacity()
    {
        return this.#opacity;
    }

    set opacity(value)
    {
        this.#opacity = Math.max(0, Math.min(value, 1));

        if(this.#image)
            this.#image.style.opacity = String(this.#opacity);
    }

    initialize()
    {
        this.app.on('ar:ready', this.#onSessionReady, this);
        this.app.on('ar:targetfound', this.#onTargetFound, this);
        this.app.on('ar:targetlost', this.#onTargetLost, this);

        this.once('destroy', () => {
            this.app.off('ar:targetlost', this.#onTargetLost, this);
            this.app.off('ar:targetfound', this.#onTargetFound, this);
            this.app.off('ar:ready', this.#onSessionReady, this);
        });

        this.#image = this.#createImage();
    }

    #onTargetFound(event)
    {
        this.#image.style.display = 'none';
        this.#session.gizmos.visible = false;
    }

    #onTargetLost(event)
    {
        this.#image.style.display = 'inline-block';
        this.#session.gizmos.visible = this.#wantGizmos;
    }

    #onSessionReady(event)
    {
        const session = event.session;
        const hud = session.viewport.hud;

        this.#session = session;
        this.#wantGizmos = session.gizmos.visible;
        hud.container.appendChild(this.#image);
    }

    #createImage()
    {
        const img = document.createElement('img');

        img.src = DEFAULT_IMAGE;
        img.draggable = false;
        Object.assign(img.style, {
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'inline-block',
            opacity: String(this.opacity),
            imageRendering: 'pixelated',
        });

        return img;
    }
}