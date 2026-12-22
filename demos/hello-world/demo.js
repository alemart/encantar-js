/**
 * @file Augmented Reality template for encantar.js
 * @author Alexandre Martins
 * @license Apache-2.0
 */

(function() {

/**
 * Start the AR session
 * @returns {Promise<Session>}
 */
async function startARSession()
{
    if(!AR.isSupported()) {
        throw new Error(
            'This device is not compatible with this AR experience.\n\n' +
            'User agent: ' + navigator.userAgent
        );
    }

    const tracker = AR.Tracker.Image();
    await tracker.database.add([
    {
        name: 'mage',
        image: document.getElementById('mage')
    },
    {
        name: 'cat',
        image: document.getElementById('cat')
    }
    ]);

    const viewport = AR.Viewport({
        container: document.getElementById('ar-viewport'),
        hudContainer: document.getElementById('ar-hud')
    });

    const video = document.getElementById('my-video');
    const useWebcam = (video === null);
    const source = useWebcam ? AR.Source.Camera() : AR.Source.Video(video);

    const session = await AR.startSession({
        mode: 'immersive',
        viewport: viewport,
        trackers: [ tracker ],
        sources: [ source ],
        stats: true,
        gizmos: true,
    });

    const scan = document.getElementById('scan');
    if(scan)
        scan.style.pointerEvents = 'none';

    tracker.addEventListener('targetfound', event => {
        if(scan)
            scan.hidden = true;

        console.log('Target found: ' + event.referenceImage.name);
    });

    tracker.addEventListener('targetlost', event => {
        if(scan)
            scan.hidden = false;

        console.log('Target lost: ' + event.referenceImage.name);
    });

    return session;
}

/**
 * Animation loop
 * @param {number} time
 * @param {Frame} frame
 * @returns {void}
 */
function animate(time, frame)
{
    const session = frame.session;
    const deltaTime = session.time.delta;
    const canvas = session.viewport.canvas;

    mix(frame);
    update(deltaTime, session);
    render(canvas);

    session.requestAnimationFrame(animate);
}

/**
 * Blend the physical and the virtual scenes
 * @param {Frame} frame
 * @returns {boolean} true if an image is being tracked
 */
function mix(frame)
{
    for(const result of frame.results) {
        if(result.of('image-tracker')) {
            if(result.trackables.length > 0) {
                const trackable = result.trackables[0];
                const projectionMatrix = result.viewer.view.projectionMatrix;
                const viewMatrix = result.viewer.pose.viewMatrix;
                const modelMatrix = trackable.pose.transform.matrix;

                align(projectionMatrix, viewMatrix, modelMatrix);
                return true;
            }
        }
    }

    return false;
}

/**
 * Start the Demo
 * @returns {void}
 */
function main()
{
    Promise.resolve()
    .then(() => preload())
    .then(() => startARSession())
    .then(session => {

        init(session);
        session.requestAnimationFrame(animate); // start the animation loop

    })
    .catch(error => {

        alert(error.message);

    });
}

document.addEventListener('DOMContentLoaded', main);

// -----------------------------------------------------------------------------
// Below you'll find template functions. You're supposed to fill them in.
// -----------------------------------------------------------------------------

/**
 * Align the virtual scene to the physical scene
 * @param {SpeedyMatrix} projectionMatrix
 * @param {SpeedyMatrix} viewMatrix
 * @param {SpeedyMatrix} modelMatrix
 * @returns {void}
 */
function align(projectionMatrix, viewMatrix, modelMatrix)
{
    // Use the provided matrices to align your virtual scene to the physical scene

    /*
    console.log('projectionMatrix', projectionMatrix.toString());
    console.log('viewMatrix', viewMatrix.toString());
    console.log('modelMatrix', modelMatrix.toString());

    // How to read a matrix:
    const entries = modelMatrix.read(); // entries in column-major format as an array of numbers
    console.log(entries);

    // For more information about SpeedyMatrix, check the API Reference
    */
}

/**
 * Render the virtual scene
 * @param {HTMLCanvasElement} canvas
 * @returns {void}
 */
function render(canvas)
{
    // Render your virtual scene to the provided <canvas>
}

/**
 * Update the virtual scene
 * @param {number} deltaTime seconds since the last frame
 * @param {Session} session AR session
 * @returns {void}
 */
function update(deltaTime, session)
{
    // Update the elements of your virtual scene
}

/**
 * Initialize the virtual scene
 * @param {Session} session AR session
 * @returns {void}
 */
function init(session)
{
    // Initialize your virtual scene
}

/**
 * Preload the virtual scene
 * @returns {Promise<void>}
 */
async function preload()
{
    // Preload libraries and data such as 3D models and sounds
}

})();
