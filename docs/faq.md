# Frequently Asked Questions (FAQ)

## General

### What is encantar.js?

encantar.js is a standalone GPU-accelerated Augmented Reality engine for the web. The name is derived from the Portuguese and Spanish word _encantar_, which means: to enchant, to delight, to love, to fascinate, to put a magical spell on someone or something. :sparkles:

### What about its compatibility?

encantar.js runs in any device and is compatible with all major web browsers:

| Chrome | Edge | Firefox | Opera | Safari* |
| ------ | ---- | ------- | ----- | ------- |
| ✔      | ✔    | ✔       | ✔     | ✔       |

\* use Safari 15.2 or later.

encantar.js requires WebGL2 and WebAssembly, which are widely supported.

### Is this WebXR?

No, encantar.js is not WebXR. It's [WebAR](#what-is-webar). The WebXR API allows you to access functionalities of VR and AR-capable devices in web browsers. It relies on other technologies, such as Google's ARCore or Apple's ARKit, to run the show. Those technologies are great, though they are supported on specific devices, which may or may not match your users' devices. Also, at the time of this writing, WebXR is unsupported on iPhone except through unofficial workarounds. On the other hand, encantar.js is fully standalone and is built from scratch using standard web technologies such as WebGL2 and WebAssembly, which are widely supported. It works on mobile and even on Desktop computers. My intention is to give it broad compatibility.

### What is WebAR?

As explained in the [concepts page](tutorial/concepts.md), WebAR is a set of technologies used to create Augmented Reality experiences that run in web browsers. WebAR makes it easy for users to experience AR, because they can have immediate access to the AR experiences. All they have to do is open a web page. They are not tied to specific platforms and they also don't need to download apps.

### Any recommendations?

For a good experience:

* Don't move the camera nor the target image too quickly. This produces motion blur.
* The target image should appear clearly in the video.
* The physical environment should be properly illuminated.
* If you're scanning the image on a screen, make sure to adjust the brightness. If the screen is too bright (too dark), it will cause overexposure (underexposure) in the video and tracking difficulties - details of the images will be lost. Screen reflections are also undesirable.
* If you print the image, avoid shiny materials (e.g., glossy paper). They may generate artifacts in the image and interfere with the tracking. Prefer non-reflective materials.
* Avoid low-quality cameras. Cameras of common smartphones are okay.

See also: [Guidelines for Images](guidelines-for-images.md).

### How can I contact you?

[Get in touch here](contact.md).

## Licensing

### Which edition should I pick?

There are two editions of encantar.js. They are functionally equivalent, but have significant differences in usage rights.

- [Purchase the Professional Edition](/buy){ ._blank } for distributing proprietary projects (browser delivery counts as distribution). Use it in production. No need to keep the Watermark Notices.
- [Use the Hobby Edition](https://github.com/alemart/encantar-js/releases){ ._blank } for distributing **free projects** with the Watermark Notices and licensed under the [GNU GPL](license.md). You may **not** distribute non-free/proprietary applications with it. However, you may use it for internal prototyping. Using it in production is not allowed.

|   | Hobby Edition (GPL) | Professional Edition |
| - | ------------------- | -------------------- |
| Your codebase | Same | Same |
| Best for | Free apps / Internal prototyping | Non-free apps / Client work |
| Keep Watermark Notices | Mandatory | **Waived** |
| Your projects must be free | Mandatory | **Waived** |
| Production use | No, unless your app is GPL | **Yes** |
| Suitable for proprietary works | No | **Yes** |

<div style="text-align:center" markdown>
!!! info "The Professional Edition is great for:"

    🎨 **Artists &amp; creatives** requiring brand control

    💼 **Small agencies** doing proprietary client work

    👨‍💻 **Innovators** using AR in various fields of activity

    [Buy Now](/buy){ .md-button .md-button--primary ._blank }
</div>

### What do I receive when purchasing the Professional Edition?

The Professional Edition is essential for professional proprietary work. When you purchase it, you receive a license key that unlocks a special permission. That permission allows you to distribute your proprietary applications with specific versions of the library, with no need to display the Watermark Notices in the user interface. In addition, you receive one year of library updates covered by that permission. After that period, you may continue to receive updates if you renew your purchase.

<div style="text-align:center" markdown>
!!! info "The Professional Edition offers you:"

    ✅ Permission to distribute proprietary applications

    ✅ Brand control: no Watermark Notices

    ✅ One year of library updates

    [Buy Now](/buy){ .md-button .md-button--primary ._blank }
</div>

### Do I have to renew my purchase each year?

No. The special permission is perpetual for the covered versions of the library. You only need to renew your purchase if you want to continue to receive updates to new versions of the library. If you're not renewing, freeze your covered library version in your `package.json` or equivalent.

### Can I grant that special permission to others?

No. That is an additional permission only granted by the author of the library. Others may receive that additional permission by purchasing the Professional Edition themselves.

### What if I'm making applications for clients?

Ask yourself: who is going to distribute the application?

Whoever distributes a proprietary application to others must have a license key. Browser delivery counts as distribution. If your clients are distributing proprietary applications (for example, through their own domain or app store account), then each of your clients needs their own license key. If you are the one distributing proprietary applications, then you need your own license key.

License keys are not transferable. A separate license key is required for each client who distributes proprietary applications. You can ask your client to buy a license key.

If you have your own license key, your client doesn't need a separate license key if you are going to distribute the application through your own domain and under your name. In this case, you, the author of the application, must be able to distribute that application under your name (not under the name of your client).

A license key may be issued to an individual or to a company. The licensee must be the one distributing the application.

### Any limits on the number of applications, deployments, or end users?

No, the license imposes no such limits. It's a great deal.

### Does the license cover internal development, testing, and production?

Yes.

### How can I use this library in my proprietary applications?

With the Professional Edition, copyleft applies to the library, but it does **not** extend to your applications. You can close the source code of your proprietary applications and distribute them under the terms of your choice. However, if you modify the library, then you can't make your modifications to the library proprietary.

### I'm a large organization. Am I eligible for this proprietary edition?

The Professional Edition is priced for individual creatives and small shops. While you are ineligible for this license, you may [request a separate license](contact.md) for your use case.

### I work in an academic institution. Can I use this proprietary edition?

The Professional Edition is priced for individual creatives and small shops. While your institution is ineligible for this license, we offer Academic Licenses [under request](contact.md), based on your use case.

### What if I'm a non-profit organization?

If you distribute your applications, and all their parts, as free and open-source software under the GPL, while also keeping the Watermark Notices, then you may use the Hobby Edition. Otherwise you must purchase a license, just like individuals doing non-profit works with the library.

### What if the product is beyond my means, considering my country's currency?

If you are an individual creative / artist living in a country where your local currency and present earnings place this product beyond your reach, then you may [get in touch](contact.md), tell us about your situation, and request a regional discount. If a regional discount applies to your situation, then you will receive a bonus code that can make the product more affordable to you.

The continued availability of this policy depends on good faith. If the total income in your household is sufficient for you to afford the normal price, then purchase the product for its normal price. Recognize that the library brings you extraordinary value. For those who do client work, the product pays for itself quickly. You are trusted not to abuse this policy, so that it can continue to exist.

### Can I rebrand the library and offer it as a SaaS?

No. You may not rebrand the Professional Edition of the library nor wrap it inside a product that offers similar core functionality or value. [You can't grant the special permission to others](#can-i-grant-that-special-permission-to-others). These restrictions apply even if your product includes additional features (such as a visual authoring tool for other creators), and even if it's offered as a Software as a Service (SaaS). The Professional Edition is not priced for the scale and value of platform-level redistribution. However, if you are interested in this WebAR technology, then we may be able to [reach a custom agreement](contact.md).

### Can I backport new code to covered versions of the library?

No. The special permission does not extend to the code of any versions of the library released after your update period. Thus, in order to use new code &mdash; and new features &mdash; you must either renew your purchase, or use the library under the GPL.

### Can I remove the encantar.js watermark?

Yes, provided that you [purchase the Professional Edition](/buy).

When using the Hobby Edition, you can only replace the watermark with an equivalent feature that retains the same author attributions and legal notices. Such feature must be **convenient and prominently visible in the user interface** and let users know clearly that both the library and your own application are free software licensed under the GPLv3.

Let's take a look at the requirement:

> Pursuant to Section 7(b) of the GNU General Public License version 3 ("GPLv3"), **you must retain the author attributions and the legal notices displayed by means of the encantar.js Library Watermark** in all works that are combined with or linked to this library, as well as in all other works based on this library, and in the form of **convenient and prominently visible Appropriate Legal Notices** (defined in the GPLv3).

Section 7b of the GPLv3 states that the license may be supplemented with terms:

> b) Requiring preservation of specified reasonable legal notices or author attributions in that material or in the Appropriate Legal Notices displayed by works containing it

The definition of "Appropriate Legal Notices" is in Section 0 of the license:

> An interactive user interface displays "Appropriate Legal Notices" to the extent that it includes a **convenient and prominently visible** feature that (1) displays an appropriate copyright notice, and (2) tells the user that there is no warranty for the work (except to the extent that warranties are provided), that licensees may convey the work under this License, and how to view a copy of this License. If the interface presents a list of user commands or options, such as a menu, a prominent item in the list meets this criterion.

The encantar.js watermark and its accompanying About box fulfill the aforementioned requirement by default. They are displayed conveniently and prominently on the screen: an approach suitable for mobile AR. Any other design must meet the same requirement. Therefore, when using the Hobby Edition you can't remove the watermark entirely, only change its form.

### Why pay for this library if it's open-source?

Because you'll receive [benefits that are essential for professional proprietary work](#which-edition-should-i-pick). Furthermore, a commercial offering is vital to sustain open-source AR. Commercial funding backs this independently developed library that:

1. respects your privacy and freedom
2. offers high performance, good quality, and ease of use
3. works on any device with a modern web browser, regardless of WebXR support
4. isn't locked into any vendor that may limit access or even disappear tomorrow

Building a WebAR technology from scratch with computer vision is a massive R&D undertaking. By choosing the Professional Edition, you receive a professional-grade tool with added benefits, as well as the peace of mind that comes with the knowing that your access to it will not &mdash; and effectively cannot &mdash; be removed. Your AR projects are yours to keep and share!

### Can I see this license? I am interested in making a purchase.

Yes. A draft is available [under request](contact.md).

### Do I receive support?

[I'm happy to answer library-related questions](contact.md), but purchasing the Professional Edition does not include support services such as debugging your code, unless we have a separate agreement.

## Technical questions

### Why do my models appear "laid down" in AR?

By default, encantar.js uses a right-handed coordinate system in which the z-axis is perpendicular to the tracked image, similar to [Blender](https://www.blender.org){ ._blank } in which the ground plane is XY and the z-axis points up. Nonetheless, you can [choose a different convention for the tracker](api/image-tracker.md#imageplane), so that the y-axis is perpendicular to the tracked image instead. This makes it easy to adapt the tracker to your workflow if, in your 3D scene, the ground plane is XZ.

!!! tip "Fix in your 3D engine"

    Alternatively, you can also fix the issue in your 3D engine. In your scene graph, put your 3D models under a new parent node (entity) and change its transform: set a rotation of 90 degrees around the x-axis.

### Can I increase the resolution of the tracking?

Yes. You can increase the [resolution of the tracker](api/image-tracker.md#instantiation), as well as the [resolution of the camera](api/camera-source.md#instantiation), using the API. You can also increase the resolution of the rendered virtual scene by setting the [resolution of the viewport](api/viewport.md#instantiation). Performance is affected by various factors such as upload times (GPU). Test your AR experience on your target devices to find a good balance between performance and increased resolution.

### How do I know which image is detected?

Add an [event listener](api/image-tracker.md#targetfound) to the Image Tracker, as in the example:

```js
const tracker = AR.Tracker.Image();

// ...

tracker.addEventListener('targetfound', event => {

    // print the name of the Reference Image
    console.log('Found target: ' + event.referenceImage.name);

});
```

### I am enchanted!

I know! :wink:
