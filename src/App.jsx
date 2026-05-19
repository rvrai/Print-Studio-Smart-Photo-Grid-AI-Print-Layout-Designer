import {
  useEffect,
  useRef,
  useState
} from "react";

const PAGE_SIZES = {
  A4: {
    width: 21,
    height: 29.7
  },

  A5: {
    width: 14.8,
    height: 21
  },

  Letter: {
    width: 21.59,
    height: 27.94
  },

  Legal: {
    width: 21.59,
    height: 35.56
  }
};

// ======================================
// CREATE GRID
// ======================================

const createGrid = (
  index,
  cols
) => ({

  id: crypto.randomUUID(),

  url: null,

  x: 0,
  y: 0,

  scale: 1,

  width: 5,
  height: 5,

  posX:
    (index % cols) * 5.5,

  posY:
    Math.floor(index / cols) *
    5.5,

  fit: "contain",

  rotation: 0,

  flipX: false,
  flipY: false
});

export default function App() {

  // ======================================
  // PAGE
  // ======================================

  const [pageType, setPageType] =
    useState("A4");

  const [pageOrientation,
    setPageOrientation] =
    useState("portrait");

  const [backgroundColor,
    setBackgroundColor] =
    useState("#ffffff");

  const [pagePadding,
    setPagePadding] =
    useState(0.5);

  const [showGuides,
    setShowGuides] =
    useState(true);

  // ======================================
  // GRID SETTINGS
  // ======================================

  const [rows, setRows] =
    useState(2);

  const [cols, setCols] =
    useState(3);

  const totalGrids =
    rows * cols;

  // ======================================
  // AI
  // ======================================

  const [aiProvider,
    setAiProvider] =
    useState("openai");

  const [apiKey,
    setApiKey] =
    useState("");

  const [autoExtendEnabled,
    setAutoExtendEnabled] =
    useState(false);

  const [aiLoading,
    setAiLoading] =
    useState(false);

  // ======================================
  // IMAGES
  // ======================================

  const [images, setImages] =
    useState(() =>

      Array.from(
        { length: totalGrids },
        (_, index) =>
          createGrid(
            index,
            3
          )
      )
    );

  const fileInputRef =
    useRef(null);

  // ======================================
  // PAGE SIZE
  // ======================================

  const page =
    PAGE_SIZES[pageType];

  const pageWidth =
    pageOrientation ===
    "portrait"
      ? page.width
      : page.height;

  const pageHeight =
    pageOrientation ===
    "portrait"
      ? page.height
      : page.width;

  // ======================================
  // REGENERATE GRID
  // ======================================

  const regenerateGridLayout =
    (
      newRows,
      newCols
    ) => {

      const total =
        newRows * newCols;

      setImages(prev => {

        return Array.from(
          { length: total },
          (_, index) => {

            const existing =
              prev[index];

            if (existing) {

              return {

                ...existing,

                posX:
                  (index %
                    newCols) *
                  5.5,

                posY:
                  Math.floor(
                    index /
                      newCols
                  ) * 5.5
              };
            }

            return createGrid(
              index,
              newCols
            );
          }
        );
      });
    };

  // ======================================
  // UPDATE IMAGE
  // ======================================

  const updateImage = (
    id,
    changes
  ) => {

    setImages(prev =>
      prev.map(img =>
        img.id === id
          ? {
              ...img,
              ...changes
            }
          : img
      )
    );
  };

  // ======================================
  // REMOVE GRID
  // ======================================

  const removeGrid = id => {

    setImages(prev =>
      prev.filter(
        img => img.id !== id
      )
    );
  };

  // ======================================
  // UPLOAD IMAGES
  // ======================================

  const uploadImages = e => {

    const files = [
      ...e.target.files
    ];

    setImages(prev => {

      const updated = [
        ...prev
      ];

      files.forEach(file => {

        const emptyIndex =
          updated.findIndex(
            img => !img.url
          );

        const newImage = {

          id:
            crypto.randomUUID(),

          url:
            URL.createObjectURL(
              file
            ),

          x: 0,
          y: 0,

          scale: 1,

          width: 5,
          height: 5,

          posX: 0,
          posY: 0,

          fit: "contain",

          rotation: 0,

          flipX: false,
          flipY: false
        };

        if (
          emptyIndex !== -1
        ) {

          updated[
            emptyIndex
          ] = {

            ...updated[
              emptyIndex
            ],

            ...newImage
          };
        }
      });

      return updated;
    });

    e.target.value = "";
  };

  // ======================================
  // PRINT
  // ======================================

  const printPage = () => {
    window.print();
  };

  // ======================================
  // SAVE IMAGE
  // ======================================

  const saveImage = url => {

    const a =
      document.createElement(
        "a"
      );

    a.href = url;

    a.download =
      "image.png";

    a.click();
  };

  // ======================================
  // MOCK AI EXTEND
  // ======================================

  const aiExtendImage =
    async image => {

      if (!apiKey) {

        alert(
          "Add API Key"
        );

        return;
      }

      try {

        setAiLoading(true);

        setTimeout(() => {

          updateImage(
            image.id,
            {
              scale:
                image.scale *
                1.15
            }
          );

          setAiLoading(false);

        }, 1200);

      } catch (err) {

        console.error(err);

        setAiLoading(false);
      }
    };

  // ======================================
  // CLEAN URLS
  // ======================================

  useEffect(() => {

    return () => {

      images.forEach(img => {

        if (img.url) {

          URL.revokeObjectURL(
            img.url
          );
        }
      });
    };

  }, [images]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <div className="max-w-7xl mx-auto space-y-6">

        {/* TOOLBAR */}
        <div className="bg-white rounded-3xl shadow-xl p-6 no-print">

          <div className="flex flex-wrap gap-4 items-center">

            {/* UPLOAD */}
            <button
              onClick={() =>
                fileInputRef.current?.click()
              }
              className="bg-blue-600 text-white px-5 py-3 rounded-2xl"
            >
              Upload Images
            </button>

            {/* PRINT */}
            <button
              onClick={printPage}
              className="bg-black text-white px-5 py-3 rounded-2xl"
            >
              Print
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={
                uploadImages
              }
            />

            {/* ROWS */}
            <div>

              <label className="text-sm font-medium">
                Rows
              </label>

              <input
                type="number"
                min={1}
                value={rows}
                onChange={e => {

                  const value =
                    Number(
                      e.target.value
                    );

                  setRows(value);

                  regenerateGridLayout(
                    value,
                    cols
                  );
                }}
                className="border rounded-xl p-2 ml-2 w-20"
              />
            </div>

            {/* COLS */}
            <div>

              <label className="text-sm font-medium">
                Columns
              </label>

              <input
                type="number"
                min={1}
                value={cols}
                onChange={e => {

                  const value =
                    Number(
                      e.target.value
                    );

                  setCols(value);

                  regenerateGridLayout(
                    rows,
                    value
                  );
                }}
                className="border rounded-xl p-2 ml-2 w-20"
              />
            </div>

            {/* PAGE */}
            <div>

              <label className="text-sm font-medium">
                Page
              </label>

              <select
                value={pageType}
                onChange={e =>
                  setPageType(
                    e.target.value
                  )
                }
                className="border rounded-xl p-2 ml-2"
              >
                <option>A4</option>
                <option>A5</option>
                <option>Letter</option>
                <option>Legal</option>
              </select>
            </div>

            {/* ORIENTATION */}
            <div>

              <label className="text-sm font-medium">
                Orientation
              </label>

              <select
                value={
                  pageOrientation
                }
                onChange={e =>
                  setPageOrientation(
                    e.target.value
                  )
                }
                className="border rounded-xl p-2 ml-2"
              >
                <option value="portrait">
                  Portrait
                </option>

                <option value="landscape">
                  Landscape
                </option>
              </select>
            </div>

            {/* BACKGROUND */}
            <div>

              <label className="text-sm font-medium">
                Background
              </label>

              <input
                type="color"
                value={
                  backgroundColor
                }
                onChange={e =>
                  setBackgroundColor(
                    e.target.value
                  )
                }
                className="ml-2"
              />
            </div>

            {/* PADDING */}
            <div>

              <label className="text-sm font-medium">
                Padding
              </label>

              <input
                type="number"
                step={0.1}
                value={
                  pagePadding
                }
                onChange={e =>
                  setPagePadding(
                    Number(
                      e.target.value
                    )
                  )
                }
                className="border rounded-xl p-2 ml-2 w-20"
              />
            </div>

            {/* GUIDES */}
            <label className="flex items-center gap-2">

              <input
                type="checkbox"
                checked={
                  showGuides
                }
                onChange={e =>
                  setShowGuides(
                    e.target.checked
                  )
                }
              />

              Show Guides
            </label>
          </div>

          {/* AI PANEL */}
          <div className="bg-gray-50 rounded-2xl p-4 mt-6">

            <div className="font-bold text-lg mb-4">
              AI Features
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

              {/* PROVIDER */}
              <div>

                <label className="block mb-2 text-sm font-medium">
                  Provider
                </label>

                <select
                  value={
                    aiProvider
                  }
                  onChange={e =>
                    setAiProvider(
                      e.target.value
                    )
                  }
                  className="w-full border rounded-xl p-3"
                >
                  <option value="openai">
                    OpenAI
                  </option>

                  <option value="gemini">
                    Gemini
                  </option>
                </select>
              </div>

              {/* API KEY */}
              <div className="md:col-span-2">

                <label className="block mb-2 text-sm font-medium">
                  API Key
                </label>

                <input
                  type="password"
                  value={apiKey}
                  onChange={e =>
                    setApiKey(
                      e.target.value
                    )
                  }
                  placeholder="Paste API Key"
                  className="w-full border rounded-xl p-3"
                />
              </div>

              {/* AUTO EXTEND */}
              <div className="flex items-center">

                <label className="flex items-center gap-2">

                  <input
                    type="checkbox"
                    checked={
                      autoExtendEnabled
                    }
                    onChange={e =>
                      setAutoExtendEnabled(
                        e.target.checked
                      )
                    }
                  />

                  Auto Extend
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* EDITORS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 no-print">

          {images.map(img => (

            <ImageEditor
              key={img.id}
              image={img}
              updateImage={
                updateImage
              }
              removeGrid={
                removeGrid
              }
              aiExtendImage={
                aiExtendImage
              }
              saveImage={
                saveImage
              }
              autoExtendEnabled={
                autoExtendEnabled
              }
            />
          ))}
        </div>

        {/* PRINT PAGE */}
        <div className="flex justify-center overflow-auto pb-10">

          <div
            id="print-area"
            className="shadow-2xl relative"
            style={{
              width:
                `${pageWidth}cm`,

              height:
                `${pageHeight}cm`,

              background:
                backgroundColor,

              padding:
                `${pagePadding}cm`,

              boxSizing:
                "border-box"
            }}
          >

            <div className="relative w-full h-full">

              {images.map(img => (

                <ResizableGrid
                  key={img.id}
                  image={img}
                  updateImage={
                    updateImage
                  }
                  showGuides={
                    showGuides
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI LOADING */}
      {aiLoading && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">

          <div className="bg-white rounded-3xl px-8 py-6 text-xl font-bold">

            AI Processing...
          </div>
        </div>
      )}

      <style>{`
        @media print {

          body {
            margin: 0;
            padding: 0;
            background: white;
          }

          .no-print {
            display: none !important;
          }

          #print-area {
            box-shadow: none !important;
            margin: 0;
          }

          @page {
            size: auto;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}

// ======================================
// RESIZABLE GRID
// ======================================

function ResizableGrid({
  image,
  updateImage,
  showGuides
}) {

  const resizing =
    useRef(false);

  const dragging =
    useRef(false);

  const lastX =
    useRef(0);

  const lastY =
    useRef(0);

  useEffect(() => {

    const move = e => {

      // RESIZE
      if (
        resizing.current
      ) {

        const dx =
          (e.clientX -
            lastX.current) /
          37.8;

        const dy =
          (e.clientY -
            lastY.current) /
          37.8;

        lastX.current =
          e.clientX;

        lastY.current =
          e.clientY;

        updateImage(
          image.id,
          {
            width:
              Math.max(
                2,
                image.width +
                  dx
              ),

            height:
              Math.max(
                2,
                image.height +
                  dy
              )
          }
        );
      }

      // MOVE
      if (
        dragging.current
      ) {

        const dx =
          (e.clientX -
            lastX.current) /
          37.8;

        const dy =
          (e.clientY -
            lastY.current) /
          37.8;

        lastX.current =
          e.clientX;

        lastY.current =
          e.clientY;

        updateImage(
          image.id,
          {
            posX:
              image.posX +
              dx,

            posY:
              image.posY +
              dy
          }
        );
      }
    };

    const up = () => {

      resizing.current =
        false;

      dragging.current =
        false;
    };

    window.addEventListener(
      "mousemove",
      move
    );

    window.addEventListener(
      "mouseup",
      up
    );

    return () => {

      window.removeEventListener(
        "mousemove",
        move
      );

      window.removeEventListener(
        "mouseup",
        up
      );
    };

  }, [
    image,
    updateImage
  ]);

  return (
    <div
      className="absolute overflow-hidden bg-gray-100 flex items-center justify-center"
      style={{
        width:
          `${image.width}cm`,

        height:
          `${image.height}cm`,

        left:
          `${image.posX}cm`,

        top:
          `${image.posY}cm`,

        border: showGuides
          ? "1px dashed rgba(0,0,0,0.5)"
          : "none"
      }}
    >

      {/* EMPTY */}
      {!image.url && (

        <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">

          Empty Grid
        </div>
      )}

      {/* IMAGE */}
      {image.url && (

        <img
          src={image.url}
          alt=""
          draggable={false}
          className="absolute select-none pointer-events-none"
          style={{

            width:
              image.fit ===
              "contain"
                ? "auto"
                : "100%",

            height:
              image.fit ===
              "contain"
                ? "100%"
                : "auto",

            maxWidth:
              image.fit ===
              "contain"
                ? "100%"
                : "none",

            maxHeight:
              image.fit ===
              "contain"
                ? "100%"
                : "none",

            objectFit:
              image.fit ===
              "contain"
                ? "contain"
                : "cover",

            transform: `
              translate(${image.x}%, ${image.y}%)
              scale(${image.scale})
              rotate(${image.rotation}deg)
              scaleX(${image.flipX ? -1 : 1})
              scaleY(${image.flipY ? -1 : 1})
            `
          }}
        />
      )}

      {/* SIZE */}
      <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-2 py-1 rounded-lg z-20">

        {image.width.toFixed(
          1
        )}cm ×{" "}
        {image.height.toFixed(
          1
        )}cm
      </div>

      {/* MOVE */}
      <div
        className="absolute top-0 left-0 w-full h-6 cursor-move z-20"
        onMouseDown={e => {

          dragging.current =
            true;

          lastX.current =
            e.clientX;

          lastY.current =
            e.clientY;
        }}
      />

      {/* RESIZE */}
      <div
        className="absolute bottom-0 right-0 w-5 h-5 bg-blue-600 cursor-se-resize z-20"
        onMouseDown={e => {

          resizing.current =
            true;

          lastX.current =
            e.clientX;

          lastY.current =
            e.clientY;
        }}
      />
    </div>
  );
}

function ImageEditor({
  image,
  updateImage,
  removeGrid,
  aiExtendImage,
  saveImage,
  autoExtendEnabled
}) {

  const dragging =
    useRef(false);

  const containerRef =
    useRef(null);

  const lastX =
    useRef(0);

  const lastY =
    useRef(0);

  useEffect(() => {

    const move = e => {

      if (
        !dragging.current
      ) return;

      const rect =
        containerRef.current.getBoundingClientRect();

      const dx =
        (e.clientX -
          lastX.current) /
        rect.width;

      const dy =
        (e.clientY -
          lastY.current) /
        rect.height;

      lastX.current =
        e.clientX;

      lastY.current =
        e.clientY;

      const nextX =
        image.x + dx * 100;

      const nextY =
        image.y + dy * 100;

      updateImage(
        image.id,
        {
          x: nextX,
          y: nextY
        }
      );

      // AUTO AI
      if (
        autoExtendEnabled &&
        (
          Math.abs(
            nextX
          ) > 40 ||
          Math.abs(
            nextY
          ) > 40
        )
      ) {

        aiExtendImage(
          image
        );
      }
    };

    const up = () => {

      dragging.current =
        false;
    };

    window.addEventListener(
      "mousemove",
      move
    );

    window.addEventListener(
      "mouseup",
      up
    );

    return () => {

      window.removeEventListener(
        "mousemove",
        move
      );

      window.removeEventListener(
        "mouseup",
        up
      );
    };

  }, [
    image,
    updateImage,
    autoExtendEnabled,
    aiExtendImage
  ]);

  return (
    <div className="bg-white rounded-3xl shadow-xl p-4 space-y-4">

      {/* PREVIEW */}
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-2xl border mx-auto bg-gray-100 flex items-center justify-center"
        style={{
          width: 220,
          height: 220,
          cursor: "grab"
        }}
        onMouseDown={e => {

          dragging.current =
            true;

          lastX.current =
            e.clientX;

          lastY.current =
            e.clientY;
        }}
        onWheel={e => {

          e.preventDefault();

          updateImage(
            image.id,
            {
              scale:
                Math.max(
                  0.2,
                  Math.min(
                    5,
                    image.scale -
                      e.deltaY *
                        0.005
                  )
                )
            }
          );
        }}
      >

        {image.url ? (

          <img
            src={image.url}
            alt=""
            draggable={false}
            className="absolute select-none pointer-events-none"
            style={{

              width:
                image.fit ===
                "contain"
                  ? "auto"
                  : "100%",

              height:
                image.fit ===
                "contain"
                  ? "100%"
                  : "auto",

              maxWidth:
                image.fit ===
                "contain"
                  ? "100%"
                  : "none",

              maxHeight:
                image.fit ===
                "contain"
                  ? "100%"
                  : "none",

              objectFit:
                image.fit ===
                "contain"
                  ? "contain"
                  : "cover",

              transform: `
                translate(${image.x}%, ${image.y}%)
                scale(${image.scale})
                rotate(${image.rotation}deg)
                scaleX(${image.flipX ? -1 : 1})
                scaleY(${image.flipY ? -1 : 1})
              `
            }}
          />

        ) : (

          <div className="text-gray-400">
            Empty Grid
          </div>
        )}
      </div>

      {/* CONTROLS */}
      <div className="grid grid-cols-2 gap-3">

        <button
          onClick={() =>
            updateImage(
              image.id,
              {
                fit:
                  "contain",

                scale: 1,

                x: 0,
                y: 0
              }
            )
          }
          className="bg-purple-600 text-white rounded-xl py-2"
        >
          Fit
        </button>

        <button
          onClick={() =>
            updateImage(
              image.id,
              {
                fit:
                  "cover"
              }
            )
          }
          className="bg-blue-600 text-white rounded-xl py-2"
        >
          Fill
        </button>

        <button
          onClick={() =>
            updateImage(
              image.id,
              {
                rotation:
                  image.rotation -
                  90
              }
            )
          }
          className="bg-black text-white rounded-xl py-2"
        >
          Rotate Left
        </button>

        <button
          onClick={() =>
            updateImage(
              image.id,
              {
                rotation:
                  image.rotation +
                  90
              }
            )
          }
          className="bg-black text-white rounded-xl py-2"
        >
          Rotate Right
        </button>

        <button
          onClick={() =>
            aiExtendImage(
              image
            )
          }
          className="bg-indigo-600 text-white rounded-xl py-2"
        >
          AI Extend
        </button>

        <button
          onClick={() =>
            image.url &&
            saveImage(
              image.url
            )
          }
          className="bg-green-600 text-white rounded-xl py-2"
        >
          Save
        </button>

        <button
          onClick={() =>
            removeGrid(
              image.id
            )
          }
          className="bg-red-600 text-white rounded-xl py-2 col-span-2"
        >
          Remove Grid
        </button>
      </div>
    </div>
  );
}