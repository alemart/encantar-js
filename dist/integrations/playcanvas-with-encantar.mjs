/**
 * @file PlayCanvas & encantar.js integration
 * @author Alexandre Martins
 * @license GPL-3.0-or-later
 */

import * as AR from 'encantar';
import {
    version as pcVersion,
    Asset,
    Color,
    Script,
    Vec3,
    Quat,
    ASPECT_MANUAL,
    PROJECTION_PERSPECTIVE,
    RESOLUTION_FIXED,
    FILLMODE_NONE
} from 'playcanvas';


/* Usage of the indicated versions is encouraged */
USING({
    'encantar.js': { version: '0.5.1' },
     'playcanvas': { version: '2.24.3' }
});

/** @enum {string} */
export const Resolution = {
    '240p': '240p',
    '320p': '320p',
    '360p': '360p',
    '480p': '480p',
    '720p': '720p',
    '900p': '900p',
    '1080p': '1080p',
};

/** @enum {string} */
export const ARVideoSourceType = {
    Camera: 'camera',
    File: 'file',
};

/** @enum {string} */
export const ARImageTrackerTrackableImagePlane = {
    'xy': 'xy',
    'xz': 'xz',
};

/** @enum {string} */
export const ARViewportStyle = {
    'best-fit': 'best-fit',
    'stretch': 'stretch',
    'crop': 'crop',
    'inline': 'inline',
};

/** @enum {string} */
export const ARVideoSourceCameraKind = {
    Primary: 'primary',
    Selfie: 'selfie',
};

/** @interface */
export class ARViewportSettings
{
    /**
     * Resolution of the virtual scene (i.e., rendering). Changing this may
     * impact performance, as the GPU is also busy with Computer Vision tasks.
     * Keep in mind that users may be experiencing AR on mobile screens. The
     * default setting is probably good enough.
     * 
     * @attribute
     * @type {Resolution}
     */
    resolution = '480p';

    /**
     * Style of the AR Viewport. The options are explained in detail in the
     * documentation of the encantar.js library.
     * 
     * @attribute
     * @type {ARViewportStyle}
     */
    style = 'best-fit';

    /**
     * Built-in fullscreen button included as a convenience. It's unavailable on
     * iOS at the time of this writing.
     * 
     * @attribute
     * @type {boolean}
     */
    fullscreenButton = true;

    /**
     * Name of the HTML element used as a container for the AR Viewport.
     * If it doesn't exist, it will be created automatically. Users of the
     * PlayCanvas Editor can ignore this setting.
     * 
     * @attribute
     * @type {string}
     * @visibleif {false}
     */
    container = 'ar-viewport';

    /**
     * Name of the HTML element used as a container for the Heads-Up Display
     * (HUD). If it doesn't exist, if will be created automatically. If it
     * exists, it should be a child of the AR Viewport container. Users of the
     * PlayCanvas Editor can ignore this setting.
     * 
     * @attribute
     * @type {string}
     * @visibleif {false}
     */
    hudContainer = 'ar-hud';
}

/** @interface */
export class ARDebugSettings
{
    /**
     * Whether or not to display the stats panel.
     * 
     * @attribute
     * @type {boolean}
     */
    stats = false;

    /**
     * Whether or not to display the visual gizmos.
     * 
     * @attribute
     * @type {boolean}
     */
    gizmos = false;
}

/** @interface */
export class ARVideoSourceSettingsOfCamera
{
    /**
     * Preferred camera on mobile devices.
     * 
     * @attribute
     * @type {ARVideoSourceCameraKind}
     */
    camera = ARVideoSourceCameraKind.Primary;

    /**
     * Preferred resolution of the camera. Changing this impacts performance, as
     * explained in the documentation of the encantar.js library. The browser
     * may not honor unusual resolutions. The default resolution is probably
     * good enough.
     * 
     * @attribute
     * @type {Resolution}
     */
    resolution = '360p';
}

/** @interface */
export class ARVideoSourceSettingsOfFile
{
    /**
     * Video file.
     * 
     * @attribute
     * @type {Asset}
     * @title Video file
     */
    asset;
}

/** @interface */
export class ARReferenceImage
{
    /**
     * The Reference Image that you want to track under this entity.
     * 
     * Not all images are suitable for tracking. For better results, make sure
     * to use images designed in accordance with the guidelines laid out at the
     * documentation of the encantar.js library.
     * 
     * @attribute
     * @type {Asset}
     * @resource texture
     * @title Reference Image
     */
    asset;
}

/** @abstract Source of data */
class ARSource extends Script
{
    async createSource()
    {
        return null;
    }
}

/** @abstract Tracker */
class ARTracker extends Script
{
    async createTracker()
    {
        return null;
    }
}

/**
 * Place your virtual elements under an ARRoot to display them in
 * Augmented Reality
 */
export class ARRoot extends Script
{
    static scriptName = 'arRoot';

    /**
     * The Reference Image that you want to track under this entity.
     * 
     * @attribute
     * @type {ARReferenceImage}
     */
    referenceImage = new ARReferenceImage();

    #arCamera = null;
    #results = [];
    #position = new Vec3();
    #rotation = new Quat();

    initialize()
    {
        const encantar = this.app.root.findScript('encantar');
        if(!encantar) {
            console.error('Missing encantar script. You must complete your scene');
            return;
        }

        encantar.on('targettracked', this.#onTargetTracked, this);
        this.app.on('ar:targetfound', this.#onTargetFound, this);
        this.app.on('ar:targetlost', this.#onTargetLost, this);
        this.entity.on('childinsert', this.#onChildInserted, this);
        this.on('state', this.#onStateChanged, this);

        this.once('destroy', () => {
            this.off('state', this.#onStateChanged, this);
            this.entity.off('childinsert', this.#onChildInserted, this);
            this.app.off('ar:targetlost', this.#onTargetLost, this);
            this.app.off('ar:targetfound', this.#onTargetFound, this);
            encantar.off('targettracked', this.#onTargetTracked, this);
        });

        if(!this.referenceImage?.asset)
            console.error(`Missing Reference Image for "${this.entity.name}". This entity won't appear in AR`);
    }

    postInitialize()
    {
        this.#arCamera = this.app.root.findScript('arCamera');
        if(!this.#arCamera)
            console.error('Missing arCamera. You must add an arCamera script to a Camera');

        this.entity.setLocalScale(1, 1, 1);
        this.entity.enabled = false;
    }

    update(dt)
    {
        if(this.#results.length == 0)
            return;

        const result = this.#results.pop(); // consume the last result
        this.#results.length = 0; // and discard all others, if any

        this.#align(result);
    }

    get referenceImageName()
    {
        const asset = this.referenceImage?.asset;

        if(asset)
            return asset.name + '#' + asset.id;
        else
            return '<missingno.>#' + this.entity.guid;
    }

    #align(result)
    {
        if(result.trackables.length == 0)
            return;

        const trackable = result.trackables[0];
        const pose = trackable.pose;
        const position = pose.position;
        const orientation = pose.orientation;

        this.#position.set(position.x, position.y, position.z);
        this.#rotation.set(orientation.x, orientation.y, orientation.z, orientation.w);
        this.entity.setPositionAndRotation(this.#position, this.#rotation);

        if(this.#arCamera && result.viewer)
            this.#arCamera.align(result.viewer);
    }

    #setVisible(visible, root = this.entity)
    {
        const components = root.findComponents('render');
        for(const component of components) {
            for(const meshInstance of component.meshInstances)
                meshInstance.visible = visible;
        }
    }

    #matches(referenceImage)
    {
        return this.referenceImageName === referenceImage.name;
    }

    #onTargetFound(event)
    {
        if(this.#matches(event.referenceImage)) {
            this.entity.enabled = true;
            this.fire('targetfound', event);
        }
    }

    #onTargetLost(event)
    {
        if(this.#matches(event.referenceImage)) {
            this.fire('targetlost', event);
            this.entity.enabled = false;
        }
    }

    #onTargetTracked(trackerResult)
    {
        if(!trackerResult.of('image-tracker'))
            return;

        /* We keep two animation loops: one for encantar.js, and one for
           PlayCanvas. Working in this way, we play nice with the Editor. */
        for(const trackable of trackerResult.trackables) {
            if(this.#matches(trackable.referenceImage)) {
                this.#results.push(trackerResult);
                return;
            }
        }
    }

    #onChildInserted(child)
    {
        this.#setVisible(this.entity.enabled, child);
    }

    #onStateChanged(enabled)
    {
        this.#setVisible(enabled);
    }
}

/**
 * A Camera adapted for WebAR
 */
export class ARCamera extends Script
{
    static scriptName = 'arCamera';

    #position = new Vec3();
    #rotation = new Quat();

    initialize()
    {
        this.app.on('ar:targetlost', this.#onTargetLost, this);

        this.once('destroy', () => {
            this.app.off('ar:targetlost', this.#onTargetLost, this);
        });

        if(!this.entity.camera) {
            console.warn('You should add a Camera component to your ARCamera');
            this.entity.addComponent('camera');
        }
    }

    postInitialize()
    {
        const camera = this.entity.camera;
        
        camera.aspectRatioMode = ASPECT_MANUAL;
        camera.projection = PROJECTION_PERSPECTIVE;
        camera.clearColor = new Color(0, 0, 0, 0);
        this.app.setSkybox(null);

        this.#reset();
    }

    align(viewer)
    {
        // align extrinsic parameters
        const pose = viewer.pose;
        const position = pose.position;
        const orientation = pose.orientation;

        this.#position.set(position.x, position.y, position.z);
        this.#rotation.set(orientation.x, orientation.y, orientation.z, orientation.w);
        this.entity.setPositionAndRotation(this.#position, this.#rotation);

        // align intrinsic parameters
        const camera = this.entity.camera;
        const view = viewer.view;
        const RAD2DEG = 57.29577951308232;

        camera.aspectRatio = view.aspect;
        camera.fov = (camera.horizontalFov ? view.fovx : view.fovy) * RAD2DEG;
        camera.nearClip = view.near;
        camera.farClip = view.far;
    }

    #onTargetLost(event)
    {
        this.#reset();
    }

    #reset()
    {
        this.entity.setPosition(0, 1000, 1000);
    }
}

/**
 * Video input for WebAR
 */
export class ARVideoSource extends ARSource
{
    static scriptName = 'arVideoSource';

    /**
     * The type of media that will feed the tracker.
     * 
     * @attribute
     * @type {ARVideoSourceType}
     */
    type = ARVideoSourceType.Camera;

    /**
     * Camera settings.
     * 
     * @attribute
     * @type {ARVideoSourceSettingsOfCamera}
     * @enabledif {type == 'camera'}
     */
    cameraSettings = new ARVideoSourceSettingsOfCamera();

    /**
     * File settings.
     * 
     * @attribute
     * @type {ARVideoSourceSettingsOfFile}
     * @enabledif {type == 'file'}
     */
    fileSettings = new ARVideoSourceSettingsOfFile();

    async createSource()
    {
        switch(this.type) {
            case ARVideoSourceType.Camera:
                return this.#createCameraSource();

            case ARVideoSourceType.File:
                return this.#createFileSource();

            default:
                return null;
        }
    }

    #createCameraSource()
    {
        const settings = this.cameraSettings;
        const facingMode = ({
            [ARVideoSourceCameraKind.Primary]: 'environment',
            [ARVideoSourceCameraKind.Selfie]: 'user',
        })[settings.camera];

        if(!facingMode) {
            console.error('Unknown camera kind: ' + settings.camera);
            return null;
        }

        return AR.Source.Camera({
            resolution: settings.resolution,
            constraints: { facingMode }
        });
    }

    #createFileSource()
    {
        const video = document.createElement('video');
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.crossOrigin = 'anonymous';
        video.autoplay = true;

        // iOS hack from the PlayCanvas docs
        Object.assign(video.style, {
            width: '1px',
            height: '1px',
            position: 'absolute',
            opacity: '0',
            zIndex: '-1000',
            pointerEvents: 'none'
        });

        document.body.appendChild(video);

        video.addEventListener('canplaythrough', () => video.play());
        video.addEventListener('error', () => console.error(`Can't load video file`));

        const asset = this.fileSettings.asset;
        if(asset) {
            video.src = asset.getFileUrl();
            video.load();
        }
        else
            console.error(`Missing video file. Provide a video file or use the camera.`);

        return AR.Source.Video(video);
    }
}

/**
 * Image Tracker based on Computer Vision and Natural Feature Tracking
 */
export class ARImageTracker extends ARTracker
{
    static scriptName = 'arImageTracker';

    /**
     * Resolution of the tracker. Changing this impacts performance, as
     * explained in the documentation of the encantar.js library. The default
     * resolution is probably good enough.
     * 
     * @attribute
     * @type {Resolution}
     */
    resolution = '240p';

    /**
     * The name of the 3D plane associated to any tracked image in world space.
     * XZ is suitable for the PlayCanvas Editor.
     * 
     * @attribute
     * @type {ARImageTrackerTrackableImagePlane}
     */
    imagePlane = 'xz';

    async createTracker()
    {
        const tracker = AR.Tracker.Image({
            resolution: this.resolution,
            imagePlane: this.imagePlane
        });

        const referenceImages = [];
        const assets = [];
        const candidates = this.#findImages();

        for(const { name, asset } of candidates) {
            let image = await this.#loadImage(asset.getFileUrl());
            if(!image) {
                console.warn(`Can't quickly add Reference Image "${name}" to the Image Tracker. Retrying...`);
                image = await this.#textureToImageData(asset.resource);
                if(!image) {
                    console.error(`Can't add Reference Image "${name}" to the Image Tracker`);
                    continue;
                }
            }

            referenceImages.push({ name, image });
            assets.push(asset);
        }

        if(referenceImages.length == 0)
            throw new Error('You must set your Reference Images, otherwise the Image Tracker has nothing to track!');
        else if(referenceImages.length != new Set(assets).size)
            throw new Error('Found repeated Reference Images');

        console.log(`Using ${referenceImages.length} Reference Image(s):\n${referenceImages.map(e => e.name).join('\n')}`);

        await tracker.database.add(referenceImages);
        return tracker;
    }

    #loadImage(url, timeout = 5000)
    {
        return new Promise(resolve => {
            const img = new Image();
            const succeed = () => resolve(img);
            const fail = () => resolve(null);

            if(!url) {
                fail();
                return;
            }

            img.crossOrigin = 'anonymous';
            img.onload = succeed;
            img.onerror = fail;
            setTimeout(fail, timeout);

            img.src = url;
        });
    }

    #textureToImageData(texture)
    {
        const { width, height } = texture;
        const buffer = new Uint8Array(4 * width * height);

        // the format of the texture MUST be RGBA8 (or convertible)
        return texture.read(0, 0, width, height, {
            data: buffer,
            immediate: true
        })
        .then(data => {
            const pixelData = new Uint8ClampedArray(data);
            return new ImageData(pixelData, width, height);
        });
    }

    #findImages()
    {
        const images = [];
        const arRoots = this.app.root.findScripts('arRoot');

        for(const arRoot of arRoots) {
            const asset = arRoot.referenceImage?.asset;
            if(!asset)
                continue;

            const name = arRoot.referenceImageName;
            images.push({ name, asset });
        }

        return images;
    }
}

/**
 * The interface between PlayCanvas and encantar.js
 */
export class Encantar extends Script
{
    static scriptName = 'encantar';
    static #count = 0;

    /**
     * Whether or not to start the AR session automatically. Leave this enabled
     * unless you have a reason not to.
     * 
     * @attribute
     * @type {boolean}
     */
    autoplay = true;

    /**
     * Viewport settings.
     * 
     * @attribute
     * @type {ARViewportSettings}
     */
    viewportSettings = new ARViewportSettings();

    /**
     * Debug settings.
     * 
     * @attribute
     * @type {ARDebugSettings}
     */
    debugSettings = new ARDebugSettings();

    #session = null;
    #sessionJustRequested = false;
    #observer = null;

    initialize()
    {
        if(++Encantar.#count > 1)
            console.error(`You must add at most one ${Encantar.scriptName} script to your scene`);

        this._processFrame = this._processFrame.bind(this);

        this.once('destroy', () => {
            this.#session?.end();
        });
    }

    postInitialize()
    {
        if(this.autoplay)
            this.startSession();
        else
            console.log('Autoplay is disabled. Waiting for the AR session to be started manually...');
    }

    startSession()
    {
        return Promise.resolve()
        .then(() => {
            if(this.#session || this.#sessionJustRequested || Encantar.#count > 1)
                throw new Error(`Can't start multiple sessions`);

            this.#sessionJustRequested = true;
            return this.#requestSession();
        })
        .then(session => {
            this.#session = session;
            this.#sessionJustRequested = false;
            this.#setupCanvas(session.viewport);
            this.#fixInspector(session.viewport);
            this.#registerEvents(session);
            session.requestAnimationFrame(this._processFrame);
            this.app.fire('ar:ready', { session });
        })
        .catch(error => {
            console.error(error);
            alert(error.message);
        });
    }

    get session()
    {
        return this.#session;
    }

    _processFrame(time, frame)
    {
        const session = this.#session;

        for(const result of frame.results) {
            if(result.of('image-tracker')) {
                if(result.trackables.length > 0)
                    this.fire('targettracked', result);
            }
        }

        session.requestAnimationFrame(this._processFrame);
    }

    #registerEvents(session)
    {
        const app = this.app;

        for(const tracker of session.trackers) {
            if(tracker.is('image-tracker')) {
                tracker.addEventListener('targetfound', event => {
                    app.fire('ar:targetfound', { referenceImage: event.referenceImage });
                });
                tracker.addEventListener('targetlost', event => {
                    app.fire('ar:targetlost', { referenceImage: event.referenceImage });
                });
            }
        }

        this.#observer = new MutationObserver(() => this.#fixCanvas());
        this.#observer.observe(app.graphicsDevice.canvas, { attributes: true });

        session.addEventListener('end', () => {
            this.#observer.disconnect();
            this.#observer = null;
            app.fire('ar:sessionended', { session });
            this.#session = null;
        });
    }

    async #requestSession()
    {
        if(!AR.isSupported()) {
            throw new Error(
                'This device is not compatible with this AR experience.\n\n' +
                'User agent: ' + navigator.userAgent
            );
        }

        if(!this.app.root.findScript('arRoot'))
            throw new Error('You must include at least one ARRoot in your scene');

        if(this.app.root.findScripts('arCamera').length !== 1)
            throw new Error('You must include one ARCamera in your scene');

        if(this.app.root.findComponents('camera').length > 1)
            throw new Error('Include at most one camera in your scene');

        const sources = await this.#createSources();
        if(sources.length == 0)
            throw new Error('You must add one or more AR sources to ' + this.entity.name);

        const trackers = await this.#createTrackers();
        if(trackers.length == 0)
            throw new Error('You must add one or more AR Trackers to ' + this.entity.name);

        const viewport = AR.Viewport({
            canvas: this.app.graphicsDevice.canvas,
            resolution: this.viewportSettings.resolution,
            style: this.viewportSettings.style,
            fullscreenUI: this.viewportSettings.fullscreenButton,
            container: document.getElementById(this.viewportSettings.container) ?? this.#createViewportContainer(),
            hudContainer: document.getElementById(this.viewportSettings.hudContainer) ?? undefined
        });

        const session = await AR.startSession({
            mode: (this.viewportSettings.style != 'inline' ? 'immersive' : 'inline'),
            viewport: viewport,
            trackers: trackers,
            sources: sources,
            stats: this.debugSettings.stats,
            gizmos: this.debugSettings.gizmos,
        });

        return session;
    }

    #setupCanvas(viewport)
    {
        const { width, height } = viewport.virtualSize;

        this.app.setCanvasResolution(RESOLUTION_FIXED, width, height);
        this.app.setCanvasFillMode(FILLMODE_NONE, width, height);

        this.#fixCanvas();
    }

    #fixCanvas()
    {
        // hack for the PlayCanvas Editor
        const canvas = this.app.graphicsDevice.canvas;
        const style = canvas.style;

        if(canvas.hasAttribute('class'))
            canvas.removeAttribute('class');
        if(style.getPropertyValue('width') != '100%')
            style.setProperty('width', '100%', 'important');
        if(style.getPropertyValue('height') != '100%')
            style.setProperty('height', '100%', 'important');
        if(style.getPropertyValue('margin-top') != '')
            style.removeProperty('margin-top');
    }

    #fixInspector(viewport)
    {
        // hack for the PlayCanvas Editor
        const z1 = +viewport.container.style.getPropertyValue('z-index');
        const nodes = [
            document.querySelector('.pc-inspector')?.shadowRoot?.querySelector('.pci-panel'),
            document.getElementById('application-console')
        ];

        for(const node of nodes) {
            if(node instanceof HTMLElement) {
                const z2 = +node.style.getPropertyValue('z-index');
                const z = 1 + Math.max(z1, z2);
                node.style.setProperty('z-index', String(z), 'important');
            }
        }
    }

    #createViewportContainer()
    {
        const container = document.createElement('div');
        document.body.appendChild(container);
        return container;
    }

    async #createTrackers()
    {
        const trackers = [];

        for(const script of this.entity.script.scripts) {
            if(script instanceof ARTracker) {
                const tracker = await script.createTracker();
                trackers.push(tracker);
            }
        }

        return trackers;
    }

    async #createSources()
    {
        const sources = [];

        for(const script of this.entity.script.scripts) {
            if(script instanceof ARSource) {
                const source = await script.createSource();
                sources.push(source);
            }
        }

        return sources;
    }
}

/**
 * Version check
 * @param {object} libs
 */
function USING(libs)
{
    try {
        const versionOf = { 'encantar.js': AR.version.replace(/-.*$/, ''), 'playcanvas': pcVersion };
        const check = (x,v,w) => v != w ? console.warn(`\n\n\nWARNING\n\nThis integration has been tested with ${x} version ${v}. The version in use is ${w}. Usage of ${x} version ${v} is recommended instead.\n\n\n`) : void 0;
        for(const [lib, expected] of Object.entries(libs))
            check(lib, expected.version, versionOf[lib]);
    }
    catch(e) {
        alert(e.message);
    }
}