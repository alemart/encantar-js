# Three.js integration

Documentation of the [three.js](https://threejs.org){ ._blank } integration. Study the [demos](../demos.md) for practical examples.

## Basics

### Lifecycle

The following diagram shows, in a simplified manner, the lifecycle of an AR experience. The rectangular blocks represent methods of your [ARDemo](#ardemo). Function [encantar](#encantar) starts the magic.

![Lifecycle of an AR experience](../img/lifecycle-threejs.png)

<pre style="display:none">
mermaid
flowchart TD
    _((start)) -->|encantar called| A[preload]
    A --> B[startSession]
    B -->|session started| C[init]
    C -->|demo started| D[update]
    ? -->|animation loop| D
    D --> ?{{Session active?}}
    ? -->|session ended| E[release]
    E -->|demo ended| Z((end))
</pre>

!!! tip

    Use event listeners to detect events such as [finding an image](./image-tracker.md#events) in a camera feed.

### encantar

`encantar(demo: ARDemo): Promise<ARSystem>`

The `encantar` function *enchants* a `demo`, meaning: it starts the [lifecycle](#lifecycle) of the AR experience.

*Since:* 0.3.0

**Arguments**

* `demo: ARDemo`. Your demo. See also: [ARDemo](#ardemo)

**Returns**

A promise that resolves to an [ARSystem](#arsystem) when the demo starts.

**Example**

```js
function main()
{
    const demo = new MyDemo(); // class MyDemo extends ARDemo

    encantar(demo).catch(error => {
        alert(error.message);
    });
}

document.addEventListener('DOMContentLoaded', main);
```

!!! note

    You should **not** call [session.requestAnimationFrame()](./session.md#requestanimationframe) when using this integration. The integration already calls it.

## ARDemo

`ARDemo` is the base class for Augmented Reality experiences. It's an abstract class, meaning that you must extend it. It operates within the [lifecycle](#lifecycle) of your AR experience. The integration will call its methods and control the flow of the program. Simply call [encantar](#encantar) to start the magic!

### ar

`demo.ar: ARSystem | null, read-only`

A reference to the [ARSystem](#arsystem), or `null` if the demo hasn't been started yet. See also: [lifecycle](#lifecycle)

*Since:* 0.4.0

### startSession

`startSession(): Promise<Session> | SpeedyPromise<Session>`

Start the AR [Session](session.md). This method receives no arguments. It's supposed to call [AR.startSession](session.md#instantiation) with the desired settings.

**Returns**

A promise that resolves to a Session.

!!! warning "Important"

    This is an abstract method. You **must** implement it.

!!! info "Fact"

    The tracking begins when the session is started.

### init

`init(): void | Promise<void>`

Use this method to initialize your 3D scene. See also: [ar](#ar), [preload](#preload)

**Returns**

`undefined`, or a promise that resolves to `undefined`.

**Example**

```js
class MyDemo extends ARDemo
{
    // ...

    init()
    {
        const ar = this.ar;
        const scene = ar.scene;

        // initialize the scene
        // ...
    }

    // ...
}
```

!!! warning "Important"

    Load external assets in [preload](#preload). `init` shouldn't take too long to run because the session has already started, and the user is about to begin interacting with the software. See also: [lifecycle](#lifecycle)

### update

`update(): void`

Animation step, called during the animation loop. You may want to do something with [ar.session](#session) or [ar.frame](#frame).

**Example**

```js
class MyDemo extends ARDemo
{
    // ...

    update()
    {
        const ar = this.ar;
        const session = ar.session;
        const deltaTime = session.time.delta; // given in seconds

        // ...
    }

    // ...
}
```

### release

`release(): void`

Release resources soon after the AR session is ended.

### preload

`preload(): Promise<void>`

Preload resources before starting the AR session. See also: [init](#init), [startSession](#startsession)

*Since:* 0.4.0

**Returns**

A promise that resolves to `undefined`.

!!! note

    The three.js [scene](#scene) and [renderer](#renderer) will only be available during the preload stage if you provide your own [canvas](#canvas).

### canvas

`get canvas(): HTMLCanvasElement | null`

Optional user-provided canvas. If specified, use it in your viewport when [starting the session](#startsession).

*Since:* 0.4.6

**Returns**

The canvas in which the virtual scene will be drawn.

**Example**

```js
get canvas()
{
    const canvas = document.getElementById('ar-canvas');

    if(!canvas)
        throw new Error('Missing ar-canvas');

    return canvas;
}
```

## ARSystem

`ARSystem` is a helper for creating Augmented Reality experiences. Access it via [ARDemo.ar](#ar).

### session

`ar.session: Session, read-only`

A reference to the AR [Session](session.md).

### frame

`ar.frame: Frame | null, read-only`

A reference to the current [Frame](frame.md). This will be `null` if the demo hasn't been started yet, or if the session has been ended. See also: [lifecycle](#lifecycle)

### viewer

`ar.viewer: Viewer | null, read-only`

A reference to the [Viewer](viewer.md). This will be `null` if the [frame](#frame) is `null`.

*Since:* 0.4.0

### pointers

`ar.pointers: TrackablePointer[], read-only`

An array of [TrackablePointers](trackable-pointer.md).

*Since:* 0.4.0

!!! tip

    Make sure to add a [PointerTracker](pointer-tracker.md) to your session in order to use these.

### root

`ar.root: THREE.Group, read-only`

A node that is automatically aligned to the physical scene.

!!! warning "Important"

    In most cases, objects of your virtual scene should be descendants of this node!

### camera

`ar.camera: THREE.Camera, read-only`

A camera that is automatically adjusted for AR.

### scene

`ar.scene: THREE.Scene, read-only`

The three.js scene.

### renderer

`ar.renderer: THREE.WebGLRenderer, read-only`

The three.js renderer.

### utils

`ar.utils: ARUtils, read-only`

[Utilities](#arutils) object.

*Since:* 0.4.0

## ARUtils

Utilities object.

### convertVector2

`ar.utils.convertVector2(v: Vector2): THREE.Vector2`

Convert a [Vector2](./vector2.md) into a `THREE.Vector2`.

*Since:* 0.4.0

**Arguments**

* `v: Vector2`. A 2D vector.

**Returns**

A corresponding `THREE.Vector2`.

### convertVector3

`ar.utils.convertVector3(v: Vector3): THREE.Vector3`

Convert a [Vector3](./vector3.md) into a `THREE.Vector3`.

*Since:* 0.4.0

**Arguments**

* `v: Vector3`. A 3D vector.

**Returns**

A corresponding `THREE.Vector3`.

### convertQuaternion

`ar.utils.convertQuaternion(q: Quaternion): THREE.Quaternion`

Convert a [Quaternion](./quaternion.md) into a `THREE.Quaternion`.

*Since:* 0.4.0

**Arguments**

* `q: Quaternion`. A quaternion.

**Returns**

A corresponding `THREE.Quaternion`.

### convertRay

`ar.utils.convertRay(r: Ray): THREE.Ray`

Convert a [Ray](./ray.md) into a `THREE.Ray`.

*Since:* 0.4.0

**Arguments**

* `r: Ray`. A ray.

**Returns**

A corresponding `THREE.Ray`.
