import * as pc from 'playcanvas';
import { ARRoot, ARCamera, ARVideoSource, ARImageTracker, Encantar } from 'playcanvas-with-encantar';
import { ARScanGimmick } from 'scan-gimmick';

/*

Tip: this demo is built using the PlayCanvas Engine. If you prefer a no-code
     or a low-code solution, use the PlayCanvas Editor instead. You can create
     your scenes using their visual editor instead of code (like we do here).
     Check the PlayCanvas tutorial at the encantar.js documentation for details.

*/

// -----------------------------------------------------------------------------
// Setup the PlayCanvas Engine
// -----------------------------------------------------------------------------

// create a graphics device
const canvas = document.getElementById('ar-canvas');
const device = await pc.createGraphicsDevice(canvas, {
    deviceTypes: [pc.DEVICETYPE_WEBGL2],
    alpha: true
});

// create an application with the systems and handlers it uses
const options = new pc.AppOptions();
options.graphicsDevice = device;
options.componentSystems = [
    pc.RenderComponentSystem,
    pc.CameraComponentSystem,
    pc.LightComponentSystem,
    pc.ScriptComponentSystem,
    pc.AnimComponentSystem
];
options.resourceHandlers = [
    pc.TextureHandler,
    pc.ContainerHandler,
    pc.ScriptHandler
];

const app = new pc.AppBase(canvas);
app.init(options);
app.scripts.add(Encantar);
app.scripts.add(ARVideoSource);
app.scripts.add(ARImageTracker);
app.scripts.add(ARCamera);
app.scripts.add(ARRoot);
app.scripts.add(ARScanGimmick);
app.start();




// -----------------------------------------------------------------------------
// Load Assets
// -----------------------------------------------------------------------------

const ASSET_LIST = [

    // Reference Images
    { file: 'mage.webp', type: 'texture' },
    { file: 'cat.webp', type: 'texture' },

    // 3D models
    { file: 'mage.glb', type: 'container' },
    { file: 'cat.glb', type: 'container' },

    // Textures
    { file: 'magic-circle.png', type: 'texture' },
    { file: 'it-works.png', type: 'texture' },

];

const assets = [];
const createAsset = (name, type, url) => new pc.Asset(name, type, { url }, undefined, { crossOrigin: 'anonymous' });

// 3D models and textures
for(const { file, type } of ASSET_LIST) {
    const name = file;
    const url = new URL('../assets/' + file, location.href).toString();
    const asset = createAsset(name, type, url);
    assets.push(asset);
}

// the pre-recorded video, if it exists in the page
const video = document.getElementById('my-video');
if(video) {
    const name = video.id;
    const url = video.currentSrc || video.src || video.querySelector("source")?.src;
    const asset = createAsset(name, 'binary', url);
    asset.preload = true;
    app.assets.add(asset);
    //assets.push(asset);
}

// load the assets
console.log(`Loading ${assets.length} assets...`);
try {
    await new Promise((resolve, reject) =>
        new pc.AssetListLoader(assets, app.assets)
        .load(err => !err ? resolve() : reject(err))
    );
}
catch(err) {
    console.error(err);
}




// -----------------------------------------------------------------------------
// Setup encantar for WebAR
// -----------------------------------------------------------------------------

// setup the entity
const encantar = new pc.Entity('Encantar');
encantar.addComponent('script');
encantar.script.create('encantar');
encantar.script.encantar.autoplay = false;
encantar.script.encantar.debugSettings.stats = true;
encantar.script.encantar.debugSettings.gizmos = true;
encantar.script.encantar.viewportSettings.container = 'ar-viewport';
encantar.script.encantar.viewportSettings.hudContainer = 'ar-hud';

// setup the image tracker
const arImageTracker = encantar.script.create('arImageTracker');
arImageTracker.imagePlane = 'xy';

// setup the video source
const arVideoSource = encantar.script.create('arVideoSource');
if(!video) {
    arVideoSource.type = 'camera';
    arVideoSource.cameraSettings.camera = 'primary';
}
else {
    arVideoSource.type = 'file';
    arVideoSource.fileSettings.asset = app.assets.find(video.id, 'binary');
}

// we're done configuring encantar
app.root.addChild(encantar);




// -----------------------------------------------------------------------------
// Setup the virtual scene
// -----------------------------------------------------------------------------

// setup the ambient light
app.scene.ambientLight = new pc.Color(1, 1, 1, 1);
app.scene.exposure = 1;

// create an ARCamera
const camera = new pc.Entity('ARCamera');
camera.addComponent('camera');
camera.addComponent('script');
camera.script.create('arCamera'); // remember to add the arCamera script!
app.root.addChild(camera);

// setup an ARRoot to display the Mage
const mage = new pc.Entity('ARRoot Mage');
mage.addComponent('script');
mage.script.create('arRoot');
mage.script.arRoot.referenceImage.asset = app.assets.find('mage.webp', 'texture');
mage.addChild(createCharacter('mage.glb', '#beefff', 'Idle'));
app.root.addChild(mage);

// setup another ARRoot to display the Cat
const cat = new pc.Entity('ARRoot Cat');
cat.addComponent('script');
cat.script.create('arRoot');
cat.script.arRoot.referenceImage.asset = app.assets.find('cat.webp', 'texture');
cat.addChild(createCharacter('cat.glb', '#ffffaa', 'Cheer'));
app.root.addChild(cat);

// add an ARScanGimmick to the UI (optional)
const scanGimmick = new pc.Entity('ARScanGimmick');
scanGimmick.addComponent('script');
scanGimmick.script.create('arScanGimmick');
app.root.addChild(scanGimmick);

// listen to events
app.on('ar:targetfound', event => {
    console.log('Target found: ' + event.referenceImage.name);
});

app.on('ar:targetlost', event => {
    console.log('Target lost: ' + event.referenceImage.name);
});




// -----------------------------------------------------------------------------
// Mage & Cat   /\_/\
//             ( o.o ) - meow!
// -----------------------------------------------------------------------------
function createCharacter(assetName, colorHexString = '#ffffff', clipName = '')
{
    const entity = new pc.Entity('Character');
    entity.setLocalPosition(0, -0.8, 0);

    const model = createModel(assetName, clipName);
    if(model) {
        model.setLocalScale(0.7, 0.7, 0.7);
        entity.addChild(model);
    }

    const magicCircle = createMagicCircle(colorHexString);
    entity.addChild(magicCircle);

    if(assetName.includes('cat')) {
        const label = createLabel();
        entity.addChild(label);
    }

    return entity;
}

function createLabel()
{
    // Create the material
    const texture = app.assets.find('it-works.png', 'texture')?.resource;
    const material = new pc.StandardMaterial();
    material.diffuseMap = texture;
    material.opacityMap = texture;
    material.cull = pc.CULLFACE_NONE;
    material.twoSidedLighting = true;
    material.blendType = pc.BLEND_NORMAL;
    material.update();

    // Create the entity
    const entity = new pc.Entity('Label');
    entity.setLocalPosition(0, 2, 0.5);
    entity.setLocalScale(3, 1, 1.5);
    entity.setLocalEulerAngles(90, 0, 0);
    entity.addComponent('render', { type: 'plane' });
    entity.render.material = material;

    // done!
    return entity;
}

function createMagicCircle(colorHexString = '#ffffff')
{
    // Create the material
    const texture = app.assets.find('magic-circle.png', 'texture')?.resource;
    const material = new pc.StandardMaterial();
    material.diffuseMap = texture;
    material.opacityMap = texture;
    material.cull = pc.CULLFACE_NONE;
    material.twoSidedLighting = true;
    material.blendType = pc.BLEND_NORMAL;
    material.diffuse.fromString(colorHexString);
    material.update();

    // Create the entity
    const entity = new pc.Entity('Magic Circle');
    entity.setLocalScale(4, 1, 4);
    entity.addComponent('render', { type: 'plane' });
    entity.render.material = material;

    // Set the script. We're using a quick solution for a tiny script.
    // Alternatively, define your scripts in a separate module.
    const MagicCircleScript = (class extends pc.Script
    {
        rotationSpeed = -360.0 / 8.0; // 1 full rotation every 8 seconds

        update(dt)
        {
            this.entity.rotateLocal(0, this.rotationSpeed * dt, 0);
        }
    });
    entity.addComponent('script');
    entity.script.create(MagicCircleScript);

    // done!
    return entity;
}

function createModel(assetName, clipName = '')
{
    // Create the entity
    const asset = app.assets.find(assetName, 'container');
    const entity = asset?.resource.instantiateRenderEntity();
    if(!entity)
        return null;

    // Animate the entity
    entity.addComponent('anim', { activate: true });

    // Give each clip in the GLB a state of its own
    const clipNames = asset.resource.animations.map(animation => {
        const animTrack = animation.resource;
        const stateName = animTrack.name;
        entity.anim.assignAnimation(stateName, animTrack);
        return stateName;
    });

    // If the specified clip exists, play it
    if(clipNames.indexOf(clipName) >= 0)
        entity.anim.baseLayer.play(clipName);

    // Otherwise, if a clip is specified, give a warning
    else if(clipName != '')
        console.warn(`Missing animation clip "${clipName}" in 3D model "${assetName}". Available clips: ${clipNames.join(', ')}`);

    // Otherwise, just play the first clip of the model, provided that it's defined
    else if(clipNames.length > 0)
        entity.anim.baseLayer.play(clipNames[0]);

    // done!
    return entity;
}




// -----------------------------------------------------------------------------
// Start the AR Session
// -----------------------------------------------------------------------------
encantar.script.encantar.startSession();
