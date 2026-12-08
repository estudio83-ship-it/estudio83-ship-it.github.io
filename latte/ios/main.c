/* LATTE WORLD para iPhone: una ventana con WKWebView que abre www/index.html del paquete.
   C puro sobre el runtime de Objective-C, para compilar sin Xcode. */
typedef unsigned long size_t;
typedef struct objc_object *id; typedef struct objc_selector *SEL; typedef struct objc_class *Class;
typedef signed char BOOL; typedef id (*IMP)(id, SEL, ...);
typedef struct { double x, y, w, h; } CGRect;
extern id objc_getClass(const char *); extern SEL sel_registerName(const char *); extern void objc_msgSend(void);
extern Class objc_allocateClassPair(Class, const char *, size_t); extern void objc_registerClassPair(Class);
extern BOOL class_addMethod(Class, SEL, IMP, const char *);
extern int UIApplicationMain(int, char **, id, id);
#define S(x) sel_registerName(x)
#define C(x) objc_getClass(x)
static id M0(id o, const char *s) { return ((id (*)(id, SEL))objc_msgSend)(o, S(s)); }
static id M1(id o, const char *s, id a) { return ((id (*)(id, SEL, id))objc_msgSend)(o, S(s), a); }
static id M2(id o, const char *s, id a, id b) { return ((id (*)(id, SEL, id, id))objc_msgSend)(o, S(s), a, b); }
static id M3(id o, const char *s, id a, id b, id c) { return ((id (*)(id, SEL, id, id, id))objc_msgSend)(o, S(s), a, b, c); }
static void MB(id o, const char *s, BOOL v) { ((void (*)(id, SEL, BOOL))objc_msgSend)(o, S(s), v); }
static void MI(id o, const char *s, long v) { ((void (*)(id, SEL, long))objc_msgSend)(o, S(s), v); }
static id STR(const char *c) { return ((id (*)(id, SEL, const char *))objc_msgSend)(C("NSString"), S("stringWithUTF8String:"), c); }
static id window;

static BOOL didFinish(id self, SEL _cmd, id app, id opts) {
	CGRect b = ((CGRect (*)(id, SEL))objc_msgSend)(M0(C("UIScreen"), "mainScreen"), S("bounds"));
	window = ((id (*)(id, SEL, CGRect))objc_msgSend)(M0(C("UIWindow"), "alloc"), S("initWithFrame:"), b);
	id cfg = M0(M0(C("WKWebViewConfiguration"), "alloc"), "init");
	MB(cfg, "setAllowsInlineMediaPlayback:", 1);
	MI(cfg, "setMediaTypesRequiringUserActionForPlayback:", 0);
	id prefs = M0(cfg, "preferences");
	M2(prefs, "setValue:forKey:", ((id (*)(id, SEL, BOOL))objc_msgSend)(C("NSNumber"), S("numberWithBool:"), 1), STR("allowFileAccessFromFileURLs"));
	id web = ((id (*)(id, SEL, CGRect, id))objc_msgSend)(M0(C("WKWebView"), "alloc"), S("initWithFrame:configuration:"), b, cfg);
	MB(M0(web, "scrollView"), "setScrollEnabled:", 0);
	MI(M0(web, "scrollView"), "setContentInsetAdjustmentBehavior:", 2);   /* never */
	MB(web, "setOpaque:", 0);
	id url = M3(M0(C("NSBundle"), "mainBundle"), "URLForResource:withExtension:subdirectory:", STR("index"), STR("html"), STR("www"));
	M2(web, "loadFileURL:allowingReadAccessToURL:", url, M0(url, "URLByDeletingLastPathComponent"));
	id vc = M0(M0(C("UIViewController"), "alloc"), "init");
	M1(vc, "setView:", web);
	M1(window, "setRootViewController:", vc);
	M0(window, "makeKeyAndVisible");
	return 1;
}
static BOOL hideBar(id self, SEL _cmd) { return 1; }

int main(int argc, char **argv) {
	Class d = objc_allocateClassPair((Class)C("UIResponder"), "LatteDelegate", 0);
	class_addMethod(d, S("application:didFinishLaunchingWithOptions:"), (IMP)didFinish, "c@:@@");
	objc_registerClassPair(d);
	return UIApplicationMain(argc, argv, 0, STR("LatteDelegate"));
}
