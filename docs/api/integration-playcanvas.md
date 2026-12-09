---
title: "WebAR with PlayCanvas and encantar.js"
---
# PlayCanvas integration

Documentation of the [PlayCanvas](https://playcanvas.com){ ._blank } integration.

*Since:* 0.5.1

<style>
figure img {
    width: 100%;
}
</style>

## Try the demos

Using encantar.js with PlayCanvas is straightforward. Try these demos:

1. An [AR Starter Kit](/demos/playcanvas-starter-kit/poster.html){ ._blank } built with the PlayCanvas Editor (you need an account to edit it)
2. A [basic demo](/demos/hello-playcanvas/poster.html){ ._blank } built solely with code, without the PlayCanvas Editor (no account is needed)

While you may use these demos as templates, in this guide you'll learn how to create a WebAR project from scratch. You'll gain an understanding of the different components used to create Augmented Reality with encantar.js and PlayCanvas.

!!! note

    Feel free to fork the AR Starter Kit. Just set the images that you want to track and put some 3D shapes in. Before tinkering with the project, read the [Guidelines for Images](../guidelines-for-images.md){ ._blank } and the [Recommendations for WebAR](../faq.md#any-recommendations){ ._blank }.

## Quick start

### Configure the Editor

Using the PlayCanvas Editor with encantar.js is a great choice for creating WebAR content. The Editor is an excellent collaborative visual authoring tool. If you've ever used Unity, you'll find it familiar. Using the Editor is optional: it's also possible to work solely with code, though doing so is out of the scope of this tutorial. The PlayCanvas Editor makes WebAR authoring easy to both beginners and experienced developers, and it's the focus of this guide.

First of all, [enter the PlayCanvas Editor](https://playcanvas.com/editor){ ._blank } and create a new **Empty Project** (WebXR is **not** required). Once you do, follow these steps:

1. At the center of the Editor, you'll find the **Assets Panel**. Click the **\[+\]** button at the top and create a new folder. Select that new folder by left-clicking it. Rename it to _encantar_ by changing the Name field in the **Inspector**, located to the right of the Assets Panel. <figure>![](../img/playcanvas-new-folder.png)</figure>
2. [Download encantar.js](/download){ ._blank } and upload it to your PlayCanvas project: (use the **\[+\]** button again)
    1. Upload dist/encantar.**module.js** to the encantar folder. Rename it to encantar.**mjs**.
    2. Upload the PlayCanvas integration, dist/integrations/playcanvas-with-encantar.mjs.
    3. Optionally, upload dist/addons/scan-gimmick.mjs. This is an aesthetic addon.
       <figure>![](../img/playcanvas-scripts.png)</figure>
3. In the **Project Settings**, create a new import map. Double click import-map.json in the Assets Panel to open a **Code Editor**. Erase the existing content of the file and type the following:
    ```json
    {
      "imports": {
        "encantar": "./encantar/encantar.mjs"
      }
    }
    ```
    <figure>![](../img/playcanvas-import-map.png)</figure>
4. In **Project Settings &gt; Rendering**, enable **Transparent Canvas**.
    <figure>![](../img/playcanvas-transparent-canvas.png)</figure>
5. Still in the Rendering Settings, set the Ambient Color to a yellow-ish white (C5C4B0) and the Power Preference to Default.


### Create the Scene Hierarchy

We'll create a minimal Scene Hierarchy. Let's add three entities to the Root of the scene and rename them to: Encantar, ARCamera and ARRoot. They should be configured as follows:

![](../img/playcanvas-hierarchy.png){ align=right }

1. Encantar has three scripts: "encantar", "arVideoSource" and "arImageTracker".
2. ARCamera has the Camera component and the "arCamera" script.
3. ARRoot has the "arRoot" script.

All other entities should be removed from your scene for now. Later, we'll add new entities.

!!! info "The structure works like this..."

    Entity Encantar is used to configure your WebAR project. ARCamera is a Camera adapted for Augmented Reality. ARRoot helps to align your virtual scene to the physical scene, so as to augment physical reality.

Let's see step-by-step how to set up the Scene Hierarchy in the Editor:

1. At the left side of the Editor, you'll find the **Hierarchy**. Left click the **Root** to select it. Click the **\[+\]** button and add a new entity to the Root. The new entity will appear in the Hierarchy, below the Root. Left click to select it. <figure>![](../img/playcanvas-new-entity.png)</figure>
2. Rename the new entity by changing its Name field in the **Inspector**. <figure>![](../img/playcanvas-rename-entity.png)</figure>
3. Add the Script component to the new entity by clicking on **Add Component &gt; Script** in the Inspector. Next, click on **Add Script** and select a script from the dropdown menu. <figure>![](../img/playcanvas-new-script.png)</figure> (If Add Script doesn't show up, the component widget may be minimized. In that case, click the triangle located to the left of the "Script" title.)
4. When configuring your ARCamera, make sure to add the Camera component to it. Select **Add Component &gt; Camera &gt; Perspective**. <figure>![](../img/playcanvas-new-camera.png)</figure>
5. Create the hierarchy [as instructed above](#create-the-scene-hierarchy). Entities Encantar, ARCamera and ARRoot should have the indicated scripts. They should all be placed directly under the Root. Remove any other entities by right-clicking them at the hierarchy and selecting **Delete**, or by left-clicking them and pressing Delete on your keyboard. This is the expected result: <figure>![](../img/playcanvas-hierarchy.png)</figure>


### Configure encantar.js

Once your Scene Hierarchy is set up, you'll configure encantar.js using the settings of the integration scripts. These settings are documented within the scripts themselves. They are mapped more or less directly to the various parts of the encantar.js API, such as the [Image Tracker](./image-tracker.md), the [Camera Source](./camera-source.md), the [Video Source](./video-source.md) and the [Viewport](./viewport.md). Proceed as follows:

1. Configure your AR experience in the Encantar entity. The default settings are probably good enough. The video source may be a webcam or a video file. It will feed the tracker.
    1. If the fields appear blank, click the **Parse** button at the header of each script. <figure>![](../img/playcanvas-parse-script.png)</figure>
    2. While you'll typically be using a webcam, using a pre-recorded video file is convenient for testing. WebM video files are recognized as binary assets in PlayCanvas. So, [download a test video](../assets/test-video.webm){ ._blank } and upload it to the project. Select the Encantar entity on the Hierarchy and look for the **arVideoSource** script in the Inspector. Change the **Type** to **File** and assign the video file. You can test using the webcam later. <figure>![](../img/playcanvas-video-source.png)</figure>
    3. Enable the debugging settings. The visual gizmos are particularly helpful during testing. <figure>![](../img/playcanvas-gizmos.png)</figure>
2. [Download our test image](../assets/mage.webp){ ._blank } and upload it to the project. We call that image a **Reference Image**. It's simply a texture asset that the tracker will look for. Assign it to ARRoot in the Inspector. There is no separate format for Reference Images, and no image compiler is required. <figure>![](../img/playcanvas-ar-root.png)</figure>
3. **Place your 3D content under ARRoot.** This means: create new entities as descendants of it. As an example, right click ARRoot in the Hierarchy and select **New Entity &gt; 3D &gt; Box**. Set the position of the Box to (0, 0.5, 0), so that it stays centered at the origin, but aligned to the ground plane. <figure>![](../img/playcanvas-box-position.png)</figure>
4. Tracked images will be approximately 2 world units wide or deep, depending on their aspect ratio. If you need to change the scale, do it using a descendant entity. If you change the transform of ARRoot, a script will undo your changes at runtime. <figure>![](../img/playcanvas-target-size.png)</figure>
5. Press **Launch** at the top of the Editor to test the project. <figure>![](../img/playcanvas-launch-button.png)</figure>
6. You should see a plain, single-colored Box in Augmented Reality. It works! However, it looks dull at the moment. Let's create a nicer experience. Right click the Root of the Hierarchy and select **New Entity &gt; Light &gt; Directional Light**. Set the rotation to (60&deg;, 0, 0). If you want to, get creative and add other shapes to ARRoot. Launch the project again. Yay! <figure>![](../img/playcanvas-snowman.png)</figure>
7. You may add multiple ARRoots to the Root of your scene in order to track different Reference Images. If you want to, [download another test image](../assets/cat.webp){ ._blank } and repeat the process. <figure>![](../img/playcanvas-ar-roots.png)</figure>
8. For an enhanced presentation, add a new entity called ARScanGimmick to the Root of your scene. Add the "arScanGimmick" script and set the opacity to 0.75. The script is available at dist/addons/scan-gimmick.mjs. <figure>![](../img/playcanvas-scan-gimmick.png)</figure>

!!! warning "Important"

    Not all images are suitable for tracking. [Check the guidelines](../guidelines-for-images.md){ ._blank } on how to design images that are suitable for tracking. Moreover, read the [Recommendations for WebAR](../faq.md#any-recommendations).

!!! tip

    Keep your Reference Images organized. Upload them to their own separate folder. <figure>![](../img/playcanvas-reference-images.png)</figure>

### Export your project

Click the **Publish / Download** button at the sidebar, located to the left of the Hierarchy. Select **Download** and set the **Download Format** to **Static Website**. The Editor will generate a .zip file with a runnable scene. Download and unzip the file. Next,

1. [Test the project using a local web server](../tutorial/set-up-a-web-server.md#set-up-a-local-web-server){ ._blank }; or
2. Upload all files to a web host of your choice and share the project with others; or
3. Quickly go live by clicking **Publish** and get a playcanv.as link with nothing to set up! <figure>![](../img/playcanvas-build-project.png)</figure>

Now that you've got the Image Tracking working, the next step is to use the [PlayCanvas API](https://developer.playcanvas.com){ ._blank } to create your interactive experiences. Unleash your creativity and build something amazing!

If you need further assistance, [study the demos](#try-the-demos) or [get in touch](../contact.md).

Congratulations on making it this far!

## Events

You can listen to events as in this example:

```js title="ar-target-notifier.mjs"
import { Script } from 'playcanvas';

class ARTargetNotifier extends Script
{
    initialize()
    {
        this.app.on('ar:targetfound', this.onTargetFound, this);
        this.app.on('ar:targetlost', this.onTargetLost, this);

        this.once('destroy', () => {
            this.app.off('ar:targetlost', this.onTargetLost, this);
            this.app.off('ar:targetfound', this.onTargetFound, this);
        });
    }

    onTargetFound(event)
    {
        console.log('Target found: ' + event.referenceImage.name);
    }

    onTargetLost(event)
    {
        console.log('Target lost: ' + event.referenceImage.name);
    }
}
```

### ar:ready

The main loop of encantar.js has just began. This takes place just after the AR session starts.

**Emitter**

Application

**Details**

* `session: object`. The [AR session](session.md).

### ar:sessionended

The AR session has just ended.

**Emitter**

Application

**Details**

* `session: object`. The [AR session](session.md).

### ar:targetfound

An image target has been found.

**Emitter**

Application

**Details**

* `referenceImage: ReferenceImage`. The [Reference Image](reference-image.md) that is linked to the target.

### ar:targetlost

An image target has been lost.

**Emitter**

Application

**Details**

* `referenceImage: ReferenceImage`. The [Reference Image](reference-image.md) that is linked to the target.

### targetfound

An image target associated to the emitter has been found.

**Emitter**

The arRoot script associated to the target.

**Details**

* `referenceImage: ReferenceImage`. The [Reference Image](reference-image.md) that is linked to the target.

### targetlost

An image target associated to the emitter has been lost.

**Emitter**

The arRoot script associated to the target.

**Details**

* `referenceImage: ReferenceImage`. The [Reference Image](reference-image.md) that is linked to the target.