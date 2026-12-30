"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { v4 as uuid } from "uuid";
import JoditEditor from "jodit-react";
import Link from "next/link";

import {
  Plus,
  Trash2,
  Pencil,
  X,
  Upload,
  Image as ImageIcon,
  Save,
  Search,
  ChevronDown,


  ChevronUp,
  Eye,
  Package,
} from "lucide-react";
import {
  getAvailableColors,
  getAvailablePacks,
  getColorPrice,
  getPackPrice,
} from "@/lib/product-pricing";
import {
  getProductStocks,
  hasNoAvailableInventory,
} from "@/lib/product-inventory";

// OPTIONS for the product in admin panel

const COMMUNICATION_MODES = [
  "Mesh Intercom",
  "Bluetooth Intercom",
  "Group Chat Mode",
];

const NUMBER_OF_USERS = ["Unlimited", "Up to 24", "1 : 1"];

const BLUETOOTH_VERSIONS = ["BT 6.0", "BT 5.4", "BT 5.3"];

const PROCESSOR_CHIPS = ["Single-core", "Dual-core"];

const BATTERY_CAPACITIES = ["1500mAh", "1000mAh", "800mAh"];

const WATERPROOF_RATINGS = ["IPX5", "IPX6", "IPX7"];

const OTHER_FUNCTIONS = [
  "Audio Mix Mode",
  "Radio Mode",
  "FM Radio",
  "Music Sharing",
  "Dual Phone Connection",
  "Noise Cancelling",
  "LED Light",
];

const SPECIFICATION_OPTION_DEFAULTS = {
  communicationMode: COMMUNICATION_MODES,
  numberOfUsers: NUMBER_OF_USERS,
  bluetoothVersion: BLUETOOTH_VERSIONS,
  processorChip: PROCESSOR_CHIPS,
  batteryCapacity: BATTERY_CAPACITIES,
  waterproofRating: WATERPROOF_RATINGS,
  otherFunctions: OTHER_FUNCTIONS,
};

const SPECIFICATION_GROUP_TITLES = {
  communicationMode: "Communication Mode",
  numberOfUsers: "Number of Users",
  bluetoothVersion: "Bluetooth Version",
  processorChip: "Processor Chip",
  batteryCapacity: "Battery Capacity",
  waterproofRating: "Waterproof Rating",
  otherFunctions: "Other Functions",
};

const createSpecificationOptions = (savedOptions = {}) =>
  Object.fromEntries(
    Object.entries(SPECIFICATION_OPTION_DEFAULTS).map(([field, defaults]) => [
      field,
      Array.isArray(savedOptions[field])
        ? [...savedOptions[field]]
        : [...defaults],
    ]),
  );

const createSpecificationGroups = (
  savedGroups,
  product = {},
  savedOptions = {},
) =>
  Array.isArray(savedGroups)
    ? savedGroups.map((group, index) => ({
        id: group.id || group._id || `specification-${index}`,
        field: group.field || "",
        title: group.title || "",
        options: Array.isArray(group.options) ? [...group.options] : [],
        values: Array.isArray(group.values) ? [...group.values] : [],
      }))
    : Object.entries(SPECIFICATION_OPTION_DEFAULTS).map(
        ([field, defaults]) => ({
          id: field,
          field,
          title: SPECIFICATION_GROUP_TITLES[field],
          options: Array.isArray(savedOptions[field])
            ? [...savedOptions[field]]
            : [...defaults],
          values: Array.isArray(product[field]) ? [...product[field]] : [],
        }),
      );

// EMPTY PRODUCT

const emptyProduct = {
  name: "",
  subtitle: "",
  slug: "",
  sku: "",

  category: "",

  price: "",
  singlePackPrice: "",
  dualPackPrice: "",
  packOptions: [],
  oldPrice: "",

  sale: false,
  saleLabel: "Sale",

  stock: 0,
  trackInventory: true,
  outOfStock: false,

  active: true,
  featured: false,
  hot: false,
  hotLabel: "HOT",

  images: [],
  mainImage: "",
  detailImages: [],
  frequentlyBoughtImages: [],
  frequentlyBoughtProducts: [],

  colors: [],

  communicationMode: [],
  numberOfUsers: [],
  bluetoothVersion: [],
  processorChip: [],
  batteryCapacity: [],
  waterproofRating: [],
  otherFunctions: [],
  specificationOptions: createSpecificationOptions(),
  specificationGroups: createSpecificationGroups(),

  shortDescription: "",
  description: "",
  accessoryAvailable: false,

  features: [],
  whatsIncluded: [],

  specifications: [],
  reviews: [],

  metaTitle: "",
  metaDescription: "",

  displayOrder: 0,
};

const getWhatsIncludedEditorValue = (items) => {
  const includedItems = Array.isArray(items) ? items : [];

  if (includedItems.length < 2) {
    return includedItems[0] || "";
  }

  return `<ul>${includedItems.map((item) => `<li>${item || ""}</li>`).join("")}</ul>`;
};

// CHECKBOX GROUP

function CheckboxGroup({
  title,
  options,
  values,
  onChange,
  onOptionsChange,
  onTitleChange,
  onDeleteGroup,
}) {
  const [open, setOpen] = useState(true);
  const [customOption, setCustomOption] = useState("");
  const [editingOption, setEditingOption] = useState(null);
  const [editingOptionValue, setEditingOptionValue] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(title);

  const displayedOptions = [
    ...options,
    ...values.filter((value) => !options.includes(value)),
  ];

  const toggle = (value) => {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
    } else {
      onChange([...values, value]);
    }
  };

  const addCustomOption = () => {
    const value = customOption.trim();
    if (!value) return;

    const existingOption = displayedOptions.find(
      (option) => option.toLowerCase() === value.toLowerCase(),
    );
    if (existingOption) {
      if (!values.includes(existingOption)) {
        onChange([...values, existingOption]);
      }
    } else {
      onOptionsChange([...displayedOptions, value]);
      onChange([...values, value]);
    }

    setCustomOption("");
  };

  const startEditingOption = (option) => {
    setEditingOption(option);
    
    setEditingOptionValue(option);
  };

  const saveEditedOption = (option) => {
    const value = editingOptionValue.trim();
    if (!value) return;

    const duplicate = displayedOptions.some(
      (item) => item !== option && item.toLowerCase() === value.toLowerCase(),
    );
    if (duplicate) {
      toast.error("An option with this name already exists.");
      return;
    }

    onOptionsChange(
      displayedOptions.map((item) => (item === option ? value : item)),
    );
    if (values.includes(option)) {
      onChange(values.map((item) => (item === option ? value : item)));
    }

    setEditingOption(null);
    setEditingOptionValue("");
  };

  const cancelEditingOption = () => {
    setEditingOption(null);
    setEditingOptionValue("");
  };

  const deleteOption = (option) => {
    onOptionsChange(displayedOptions.filter((item) => item !== option));
    if (values.includes(option)) {
      onChange(values.filter((item) => item !== option));
    }
    if (editingOption === option) {
      cancelEditingOption();
    }
  };

  const saveTitle = () => {
    if (onTitleChange(titleValue) !== false) {
      setEditingTitle(false);
    }
  };

  return (
    <div className="border border-[#e5e5e5] bg-white">
      <div className="flex items-center gap-2 px-4 py-3">
        {editingTitle ? (
          <>
            <input
              type="text"
              value={titleValue}
              onChange={(event) => setTitleValue(event.target.value)}
              aria-label={`Edit ${title} heading`}
              className="h-[38px] min-w-0 flex-1 border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C]"
            />
            <button
              type="button"
              onClick={saveTitle}
              disabled={!titleValue.trim()}
              aria-label={`Save ${title} heading`}
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center bg-black text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Save size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setTitleValue(title);
                setEditingTitle(false);
              }}
              aria-label={`Cancel editing ${title} heading`}
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center border border-[#ddd] text-[#555]"
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex min-w-0 flex-1 items-center justify-between py-1 text-left"
            >
              <span className="truncate text-[13px] font-semibold text-[#222]">
                {title}
              </span>
              {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTitleValue(title);
                setEditingTitle(true);
              }}
              aria-label={`Edit ${title} heading`}
              className="flex h-8 w-8 shrink-0 items-center justify-center text-[#555] hover:bg-[#f5f5f5]"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={onDeleteGroup}
              aria-label={`Delete ${title} heading`}
              className="flex h-8 w-8 shrink-0 items-center justify-center text-[#DA291C] hover:bg-[#fff3f2]"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      </div>

      {open && (
        <div className="grid grid-cols-1 gap-2 border-t border-[#eee] p-4 sm:grid-cols-2">
          {displayedOptions.map((option) =>
            editingOption === option ? (
              <div key={option} className="flex min-w-0 items-center gap-2">
                <input
                  type="text"
                  value={editingOptionValue}
                  onChange={(event) =>
                    setEditingOptionValue(event.target.value)
                  }
                  aria-label={`Edit ${title} option`}
                  className="h-[38px] min-w-0 flex-1 border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C]"
                />
                <button
                  type="button"
                  onClick={() => saveEditedOption(option)}
                  disabled={!editingOptionValue.trim()}
                  aria-label={`Save ${title} option`}
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center bg-black text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Save size={14} />
                </button>
                <button
                  type="button"
                  onClick={cancelEditingOption}
                  aria-label={`Cancel editing ${title} option`}
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center border border-[#ddd] text-[#555]"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div
                key={option}
                className="flex min-w-0 items-center justify-between gap-2 text-[12px] text-[#555]"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={values.includes(option)}
                    onChange={() => toggle(option)}
                    className="h-4 w-4 shrink-0 accent-[#DA291C]"
                  />
                  <span className="truncate">{option}</span>
                </label>
                <button
                  type="button"
                  onClick={() => startEditingOption(option)}
                  aria-label={`Edit ${title} option ${option}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center text-[#555] hover:bg-[#f5f5f5]"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteOption(option)}
                  aria-label={`Delete ${title} option ${option}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center text-[#DA291C] hover:bg-[#fff3f2]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          )}

          <div className="col-span-full flex gap-2">
            <input
              type="text"
              value={customOption}
              onChange={(event) => setCustomOption(event.target.value)}
              placeholder="Add custom option"
              aria-label={`Add custom ${title.toLowerCase()}`}
              className="h-[38px] min-w-0 flex-1 border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C]"
            />
            <button
              type="button"
              onClick={addCustomOption}
              disabled={!customOption.trim()}
              className="flex h-[38px] items-center gap-1 bg-black px-3 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={14} />
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// INPUT

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  step,
  maxLength,
}) {
  return (
    <div>
      <label className="mb-2 block text-[12px] font-semibold text-[#333]">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        step={step}
        maxLength={maxLength}
        className="h-[44px] w-full rounded-[4px] border border-[#ddd] bg-white px-3 text-[13px] outline-none transition focus:border-[#DA291C]"
      />
    </div>
  );
}

// TEXTAREA

function TextArea({ label, value, onChange, placeholder, rows = 5 }) {
  return (
    <div>
      <label className="mb-2 block text-[12px] font-semibold text-[#333]">
        {label}
      </label>

      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full resize-none rounded-[4px] border border-[#ddd] bg-white p-3 text-[13px] outline-none transition focus:border-[#DA291C]"
      />
    </div>
  );
}

function RichTextEditor({ label, value, onChange, placeholder }) {
  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Enter product description...",
      height: 360,
      toolbarAdaptive: false,
      buttons: [
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "ul",
        "ol",
        "|",
        "paragraph",
        "h2",
        "h3",
        "h4",
        "|",
        "align",
        "link",
        "undo",
        "redo",
      ],
      showCharsCounter: false,
      showWordsCounter: true,
      showXPathInStatusbar: false,
    }),
    [placeholder],
  );

  return (
    <div>
      <label className="mb-2 block text-[12px] font-semibold text-[#333]">
        {label}
      </label>
      <div className="overflow-hidden rounded-[4px] border border-[#ddd] bg-white [&_.jodit-wysiwyg]:min-h-[280px]">
        <JoditEditor value={value || ""} config={config} onChange={onChange} />
      </div>
    </div>
  );
}

// SECTION

function Section({ title, description, children }) {
  return (
    <div className="rounded-[6px] border border-[#e5e5e5] bg-white">
      <div className="border-b border-[#eee] px-5 py-4">
        <h2 className="text-[16px] font-semibold text-[#222]">{title}</h2>

        {description && (
          <p className="mt-1 text-[11px] text-[#999]">{description}</p>
        )}
      </div>

      <div className="p-5">{children}</div>
    </div>
  );
}

// PRODUCT PAGE

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [product, setProduct] = useState(emptyProduct);
  const singlePackColor = getAvailableColors(product, "Single")[0] || null;
  const singlePackPrice = getColorPrice(
    product,
    singlePackColor,
    "Single",
  );

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [updatingStatusIds, setUpdatingStatusIds] = useState([]);

  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
const itemsPerPage = 10;

  const [frequentlyBoughtSearch, setFrequentlyBoughtSearch] = useState("");

  const [newSpecificationGroupTitle, setNewSpecificationGroupTitle] =
    useState("");

  const [showForm, setShowForm] = useState(false);

  const [draggedImage, setDraggedImage] = useState(null);

  const [dragOverImage, setDragOverImage] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [productsRes, categoriesRes] = await Promise.all([
        fetch("/api/products", {
          cache: "no-store",
        }),

        fetch("/api/categories", {
          cache: "no-store",
        }),
      ]);

      const productsData = await productsRes.json();

      const categoriesData = await categoriesRes.json();

      setProducts(Array.isArray(productsData) ? productsData : []);

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
    } catch (error) {
      console.error(error);

      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  // FETCH

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadData]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("add") === "true") {
      setProduct(emptyProduct);
      setEditingId(null);
      setShowForm(true);
    }
  }, []);

  // FORM CHANGE

  const updateProduct = (field, value) => {
    setProduct((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateSpecificationGroup = (groupId, updates) => {
    setProduct((prev) => {
      const group = prev.specificationGroups.find(
        (item) => item.id === groupId,
      );
      if (!group) return prev;

      const updatedProduct = {
        ...prev,
        specificationGroups: prev.specificationGroups.map((item) =>
          item.id === groupId ? { ...item, ...updates } : item,
        ),
      };

      if (group.field && updates.values) {
        updatedProduct[group.field] = updates.values;
      }

      if (group.field && updates.options) {
        updatedProduct.specificationOptions = {
          ...prev.specificationOptions,
          [group.field]: updates.options,
        };
      }

      return updatedProduct;
    });
  };

  const updateSpecificationGroupTitle = (groupId, title) => {
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      toast.error("Specification heading cannot be empty.");
      return false;
    }

    const duplicate = product.specificationGroups.some(
      (group) =>
        group.id !== groupId &&
        group.title.trim().toLowerCase() === normalizedTitle.toLowerCase(),
    );
    if (duplicate) {
      toast.error("A specification heading with this name already exists.");
      return false;
    }

    updateSpecificationGroup(groupId, { title: normalizedTitle });
    return true;
  };

  const addSpecificationGroup = () => {
    const title = newSpecificationGroupTitle.trim();
    if (!title) return;

    const duplicate = product.specificationGroups.some(
      (group) => group.title.trim().toLowerCase() === title.toLowerCase(),
    );
    if (duplicate) {
      toast.error("A specification heading with this name already exists.");
      return;
    }

    setProduct((prev) => ({
      ...prev,
      specificationGroups: [
        ...prev.specificationGroups,
        {
          id: uuid(),
          field: "",
          title,
          options: [],
          values: [],
        },
      ],
    }));
    setNewSpecificationGroupTitle("");
  };

  const deleteSpecificationGroup = (groupId) => {
    setProduct((prev) => {
      const group = prev.specificationGroups.find(
        (item) => item.id === groupId,
      );
      if (!group) return prev;

      const updatedProduct = {
        ...prev,
        specificationGroups: prev.specificationGroups.filter(
          (item) => item.id !== groupId,
        ),
      };

      if (group.field) {
        updatedProduct[group.field] = [];
        updatedProduct.specificationOptions = {
          ...prev.specificationOptions,
          [group.field]: [],
        };
      }

      return updatedProduct;
    });
  };

  const uploadImages = async (files) => {
    if (!files?.length) return;

    try {
      setUploading(true);

      const formData = new FormData();

      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Upload failed");
      }

      setProduct((prev) => {
        const images = [...prev.images, ...data.urls];

        return {
          ...prev,

          images,

          mainImage: prev.mainImage || images[0] || "",
        };
      });

      toast.success("Images uploaded");
    } catch (error) {
      console.error(error);

      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const uploadVariantImage = async (file, onUploaded) => {
    if (!file) return;

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("files", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!data.success || !data.urls?.[0]) {
        throw new Error(data.message || "Upload failed");
      }

      onUploaded(data.urls[0]);
      toast.success("Variant image uploaded");
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Variant image upload failed");
    } finally {
      setUploading(false);
    }
  };

  // UPLOAD PRODUCT DETAIL IMAGES

  const uploadDetailImages = async (files) => {
    if (!files?.length) return;

    try {
      setUploading(true);

      const formData = new FormData();

      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Upload failed");
      }

      setProduct((prev) => ({
        ...prev,

        detailImages: [...(prev.detailImages || []), ...(data.urls || [])],
      }));

      toast.success("Product detail images uploaded");
    } catch (error) {
      console.error(error);

      toast.error(error.message || "Detail image upload failed");
    } finally {
      setUploading(false);
    }
  };

  // REMOVE PRODUCT DETAIL IMAGE

  const removeDetailImage = (index) => {
    setProduct((prev) => ({
      ...prev,

      detailImages: (prev.detailImages || []).filter((_, i) => i !== index),
    }));
  };

  const uploadFrequentlyBoughtImages = async (files) => {
    if (!files?.length) return;

    try {
      setUploading(true);

      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || "Upload failed");
      }

      setProduct((prev) => ({
        ...prev,
        frequentlyBoughtImages: [
          ...(prev.frequentlyBoughtImages || []),
          ...(data.urls || []),
        ],
      }));

      toast.success("Frequently bought images uploaded");
    } catch (error) {
      console.error(error);
      toast.error("Frequently bought images upload failed");
    } finally {
      setUploading(false);
    }
  };

  // REMOVE IMAGE

  const removeImage = (index) => {
    setProduct((prev) => {
      const images = prev.images.filter((_, i) => i !== index);

      let mainImage = prev.mainImage;

      if (mainImage === prev.images[index]) {
        mainImage = images[0] || "";
      }

      return {
        ...prev,
        images,
        mainImage,
      };
    });
  };

  const moveImage = (field, fromIndex, toIndex) => {
    setProduct((prev) => {
      const images = [...(prev[field] || [])];

      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= images.length ||
        toIndex >= images.length
      ) {
        return prev;
      }

      const [movedImage] = images.splice(fromIndex, 1);
      images.splice(toIndex, 0, movedImage);

      return {
        ...prev,
        [field]: images,
      };
    });
  };

  const startImageDrag = (event, field, index) => {
    setDraggedImage({ field, index });
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", `${field}:${index}`);
  };

  const finishImageDrag = () => {
    setDraggedImage(null);
    setDragOverImage(null);
  };

  const dropImage = (event, field, index) => {
    event.preventDefault();

    if (draggedImage?.field === field) {
      moveImage(field, draggedImage.index, index);
    }

    finishImageDrag();
  };

  const addPackOption = () => {
    setProduct((prev) => ({
      ...prev,
      packOptions: [
        ...prev.packOptions,
        {
          name:
            ["Single", "Dual"].find(
              (name) =>
                !prev.packOptions.some(
                  (option) =>
                    option.name.trim().toLowerCase() === name.toLowerCase(),
                ),
            ) || `Pack ${prev.packOptions.length + 1}`,
          price: "",
          oldPrice: "",
          stock: "",
          image: "",
          colors: [],
        },
      ],
    }));
  };

  const updatePackOption = (index, field, value) => {
    setProduct((prev) => ({
      ...prev,
      packOptions: prev.packOptions.map((option, optionIndex) =>
        optionIndex === index ? { ...option, [field]: value } : option,
      ),
    }));
  };

  const removePackOption = (index) => {
    setProduct((prev) => ({
      ...prev,
      packOptions: prev.packOptions.filter(
        (_, optionIndex) => optionIndex !== index,
      ),
    }));
  };

  const addPackColor = (packIndex) => {
    setProduct((prev) => ({
      ...prev,
      packOptions: prev.packOptions.map((option, optionIndex) =>
        optionIndex === packIndex
          ? {
              ...option,
              colors: [
                ...option.colors,
                {
                  name: "",
                  value: "#000000",
                  image: "",
                  price: "",
                  oldPrice: "",
                  stock: "",
                },
              ],
            }
          : option,
      ),
    }));
  };

  const updatePackColor = (packIndex, colorIndex, field, value) => {
    setProduct((prev) => ({
      ...prev,
      packOptions: prev.packOptions.map((option, optionIndex) =>
        optionIndex === packIndex
          ? {
              ...option,
              colors: option.colors.map((color, index) =>
                index === colorIndex ? { ...color, [field]: value } : color,
              ),
            }
          : option,
      ),
    }));
  };

  const removePackColor = (packIndex, colorIndex) => {
    setProduct((prev) => ({
      ...prev,
      packOptions: prev.packOptions.map((option, optionIndex) =>
        optionIndex === packIndex
          ? {
              ...option,
              colors: option.colors.filter((_, index) => index !== colorIndex),
            }
          : option,
      ),
    }));
  };

  // ARRAY FIELD

  const addArrayItem = (field) => {
    setProduct((prev) => ({
      ...prev,

      [field]: [...prev[field], ""],
    }));
  };

  const updateArrayItem = (field, index, value) => {
    setProduct((prev) => ({
      ...prev,

      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  };

  const removeArrayItem = (field, index) => {
    setProduct((prev) => ({
      ...prev,

      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // SPECIFICATION

  const addSpecification = () => {
    setProduct((prev) => ({
      ...prev,

      specifications: [
        ...prev.specifications,

        {
          label: "",
          value: "",
        },
      ],
    }));
  };

  const updateSpecification = (index, field, value) => {
    setProduct((prev) => ({
      ...prev,

      specifications: prev.specifications.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    }));
  };

  const removeSpecification = (index) => {
    setProduct((prev) => ({
      ...prev,

      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  const updateReview = (index, field, value) => {
    setProduct((prev) => ({
      ...prev,
      reviews: prev.reviews.map((review, reviewIndex) =>
        reviewIndex === index ? { ...review, [field]: value } : review,
      ),
    }));
  };

  const removeReview = (index) => {
    setProduct((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, reviewIndex) => reviewIndex !== index),
    }));
  };

  // EDIT

  const handleEdit = (item) => {
    setEditingId(item._id);
    setNewSpecificationGroupTitle("");

    const savedPackOptions = Array.isArray(item.packOptions)
      ? item.packOptions
      : [];
    const legacyPackNames = getAvailablePacks(item);
    const packOptionsToEdit =
      savedPackOptions.length > 0
        ? savedPackOptions
        : (legacyPackNames.length
            ? legacyPackNames
            : item.colors?.length
              ? ["Single"]
              : []
          ).map((name) => ({
            name,
            price: getPackPrice(item, name),
            colors: (item.colors || []).map((color) => ({
              ...color,
              price:
                color.price == null ? "" : getColorPrice(item, color, name),
            })),
          }));

    setProduct({
      ...emptyProduct,

      ...item,

      category: item.category?._id || item.category || "",
      price: String(item.price ?? item.singlePackPrice ?? ""),
      singlePackPrice: "",
      dualPackPrice: "",
      packOptions: packOptionsToEdit.map((option) => ({
        ...option,
        name: option.name || "",
        price: option.price == null ? "" : String(option.price),
        oldPrice: option.oldPrice == null ? "" : String(option.oldPrice),
        stock: option.stock == null ? "" : String(option.stock),
        colors: (option.colors || []).map((color) => ({
          ...color,
          price: color.price == null ? "" : String(color.price),
          oldPrice: color.oldPrice == null ? "" : String(color.oldPrice),
          stock: color.stock == null ? "" : String(color.stock),
        })),
      })),
      accessoryAvailable: item.accessoryAvailable === true,

      images: item.images || [],
      detailImages: item.detailImages || [],
      frequentlyBoughtImages: item.frequentlyBoughtImages || [],
      frequentlyBoughtProducts: (item.frequentlyBoughtProducts || []).map(
        (id) => String(id?._id || id),
      ),
      specificationOptions: createSpecificationOptions(
        item.specificationOptions || {},
      ),
      specificationGroups: createSpecificationGroups(
        item.specificationGroups,
        item,
        item.specificationOptions || {},
      ),

      colors: [],

      communicationMode: item.communicationMode || [],

      numberOfUsers: item.numberOfUsers || [],

      bluetoothVersion: item.bluetoothVersion || [],

      processorChip: item.processorChip || [],

      batteryCapacity: item.batteryCapacity || [],

      waterproofRating: item.waterproofRating || [],

      otherFunctions: item.otherFunctions || [],

      features: item.features || [],

      whatsIncluded: item.whatsIncluded || [],

      specifications: item.specifications || [],

      reviews: item.reviews || [],
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const resetForm = () => {
    setProduct(emptyProduct);

    setEditingId(null);
    setFrequentlyBoughtSearch("");
    setNewSpecificationGroupTitle("");

    setShowForm(false);
  };

  // SAVE

  const handleSubmit = async () => {
    if (!product.name.trim()) {
      return toast.error("Product name is required");
    }

    if (!product.category) {
      return toast.error("Please select category");
    }

    const firstPack = product.packOptions[0];
    const effectivePrice =
      firstPack
        ? getColorPrice(
            product,
            firstPack.colors?.[0] || null,
            firstPack.name,
          )
        : Number(product.price);
    const effectiveOldPrice =
      firstPack?.oldPrice !== "" &&
      firstPack?.oldPrice != null &&
      Number.isFinite(Number(firstPack.oldPrice))
        ? Number(firstPack.oldPrice)
        : Number(product.oldPrice || 0);

    if (
      (!firstPack && product.price === "") ||
      !Number.isFinite(effectivePrice) ||
      effectivePrice < 0
    ) {
      return toast.error("Enter valid price");
    }

    if (
      !Number.isInteger(Number(product.stock || 0)) ||
      Number(product.stock || 0) < 0
    ) {
      return toast.error("Enter a whole stock quantity.");
    }

    const packNames = product.packOptions.map((option) =>
      option.name.trim().toLowerCase(),
    );
    if (
      packNames.some((name) => !name) ||
      new Set(packNames).size !== packNames.length
    ) {
      return toast.error("Enter a unique name for each pack option.");
    }

    for (const option of product.packOptions) {
      if (
        option.colors.length === 0 &&
        (option.stock === "" ||
          !Number.isInteger(Number(option.stock)) ||
          Number(option.stock) < 0)
      ) {
        return toast.error(`Enter a whole stock quantity for ${option.name}.`);
      }

      if (
        option.price !== "" &&
        option.price != null &&
        (!Number.isFinite(Number(option.price)) || Number(option.price) < 0)
      ) {
        return toast.error(`Enter a valid price for ${option.name}.`);
      }

      if (
        option.oldPrice !== "" &&
        option.oldPrice != null &&
        (!Number.isFinite(Number(option.oldPrice)) ||
          Number(option.oldPrice) < 0)
      ) {
        return toast.error(`Enter a valid old price for ${option.name}.`);
      }

      for (const color of option.colors) {
        if (
          color.stock === "" ||
          !Number.isInteger(Number(color.stock)) ||
          Number(color.stock) < 0
        ) {
          return toast.error(
            `Enter a whole stock quantity for ${color.name || "each color"}.`,
          );
        }
        if (!color.name.trim()) {
          return toast.error(`Enter a color name for ${option.name}.`);
        }
        if (
          color.price === "" ||
          color.price == null ||
          !Number.isFinite(Number(color.price)) ||
          Number(color.price) < 0
        ) {
          return toast.error(
            `Enter a valid selling price for ${color.name} in ${option.name}.`,
          );
        }
        if (
          color.oldPrice !== "" &&
          color.oldPrice != null &&
          (!Number.isFinite(Number(color.oldPrice)) ||
            Number(color.oldPrice) < 0)
        ) {
          return toast.error(
            `Enter a valid old price for ${color.name} in ${option.name}.`,
          );
        }
      }
    }

    try {
      setSaving(true);

      const payload = {
        ...product,
        singlePackPrice: null,
        dualPackPrice: null,
        packOptions: product.packOptions.map((option) => ({
          ...option,
          name: option.name.trim(),
          price:
            option.price === "" || option.price == null
              ? null
              : Number(option.price),
          stock: Number(option.stock || 0),
          oldPrice:
            option.oldPrice === "" || option.oldPrice == null
              ? null
              : Number(option.oldPrice),
          colors: option.colors.map((color) => ({
            ...color,
            name: color.name.trim(),
            price: Number(color.price),
            stock: Number(color.stock || 0),
            oldPrice:
              color.oldPrice === "" || color.oldPrice == null
                ? null
                : Number(color.oldPrice),
          })),
        })),
        accessoryAvailable: product.accessoryAvailable === true,

        price: effectivePrice,

        oldPrice: effectiveOldPrice,

        stock: Number(product.stock || 0),

        displayOrder: Number(product.displayOrder || 0),

        colors: [],
      };

      if (hasNoAvailableInventory(payload)) {
        payload.active = false;
      }

      const url = editingId ? `/api/products/${editingId}` : "/api/products";

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (
        !Array.isArray(data.product?.packOptions) ||
        data.product.packOptions.length !== payload.packOptions.length ||
        payload.packOptions.some((option, index) => {
          const savedOption = data.product.packOptions[index];
          return (
            savedOption?.name !== option.name ||
            (savedOption?.price == null
              ? option.price !== null
              : Number(savedOption.price) !== option.price) ||
            Number(savedOption?.stock || 0) !== option.stock ||
            !Array.isArray(savedOption?.colors) ||
            savedOption.colors.length !== option.colors.length ||
            option.colors.some((color, colorIndex) => {
              const savedColor = savedOption.colors[colorIndex];
              return (
                savedColor?.name !== color.name ||
                Number(savedColor?.price) !== color.price ||
                Number(savedColor?.stock || 0) !== color.stock
              );
            })
          );
        }) ||
        data.product?.accessoryAvailable !== payload.accessoryAvailable
      ) {
        throw new Error(
          "The product was not saved with the updated pack options and prices. Please try again.",
        );
      }

      toast.success(editingId ? "Product updated" : "Product created");

      resetForm();

      await loadData();
    } catch (error) {
      console.error(error);

      toast.error(error.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (item, status) => {
    const active = status === "active";
    const productId = String(item._id);

    setUpdatingStatusIds((current) => [...current, productId]);

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to update product status");
      }

      if (data.product?.active !== active) {
        throw new Error("Product status was not saved. Please try again.");
      }

      setProducts((current) =>
        current.map((product) =>
          String(product._id) === productId ? { ...product, active } : product,
        ),
      );

      toast.success(`Product marked ${active ? "Active" : "Hidden"}`);
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Failed to update product status");
    } finally {
      setUpdatingStatusIds((current) =>
        current.filter((id) => id !== productId),
      );
    }
  };

  // DELETE

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setProducts((prev) => prev.filter((item) => item._id !== id));

      toast.success("Product deleted");
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete product");
    }
  };

  // FILTER PRODUCTS

  const filteredProducts = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return products;
    }

    return products.filter(
      (item) =>
        item.name?.toLowerCase().includes(value) ||
        item.sku?.toLowerCase().includes(value) ||
        item.category?.name?.toLowerCase().includes(value),
    );
  }, [products, search]);






// PAGINATION

const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

const paginatedProducts = filteredProducts.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage,
);

const startItem =
  filteredProducts.length === 0
    ? 0
    : (currentPage - 1) * itemsPerPage + 1;

const endItem = Math.min(
  currentPage * itemsPerPage,
  filteredProducts.length,
);





  const selectedFrequentlyBoughtIds = Array.isArray(
    product.frequentlyBoughtProducts,
  )
    ? product.frequentlyBoughtProducts.map((id) => String(id?._id || id))
    : [];
  const availableFrequentlyBoughtProducts = products.filter((item) => {
    const value = frequentlyBoughtSearch.trim().toLowerCase();
    const searchableText =
      `${item.name || ""} ${item.sku || ""} ${item.category?.name || ""}`.toLowerCase();

    return (
      String(item._id) !== String(editingId) && searchableText.includes(value)
    );
  });

  const toggleFrequentlyBoughtProduct = (productId) => {
    const id = String(productId);

    setProduct((prev) => {
      const selected = (prev.frequentlyBoughtProducts || []).map((item) =>
        String(item?._id || item),
      );

      return {
        ...prev,
        frequentlyBoughtProducts: selected.includes(id)
          ? selected.filter((item) => item !== id)
          : [...selected, id],
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] p-5 md:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-[28px] font-semibold text-black">Products</h1>

          <p className="mt-1 text-[13px] text-[#777]">
            Add and manage all EDYELL products.
          </p>
        </div>

        <Link
          href="/admin/products?add=true"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[42px] items-center justify-center gap-2 bg-[#DA291C] px-5 text-[13px] font-medium text-white hover:bg-[#b91f15]"
        >
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {showForm && (
        <div className="mb-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-[21px] font-semibold text-black">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>

              <p className="mt-1 text-[12px] text-[#888]">
                Enter complete product information.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="flex h-[38px] items-center gap-2 border border-[#ddd] bg-white px-4 text-[12px]"
            >
              <X size={15} />
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_350px]">
            <div className="space-y-6">
              {/* BASIC INFORMATION */}

              <Section
                title="Basic Information"
                description="Product name, SKU, category and URL."
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-5">
                    <div className="w-full">
                      <label className="mb-2 block text-sm font-medium">
                        Product Name *
                      </label>
                      <textarea
                        rows={2}
                        className="min-h-[80px] w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        value={product.name}
                        onChange={(e) => updateProduct("name", e.target.value)}
                        placeholder="EDYELL C9 Intercom"
                      />
                    </div>
                    <Input
                      label="Subtitle"
                      value={product.subtitle}
                      onChange={(value) => updateProduct("subtitle", value)}
                      placeholder="Enter product subtitle"
                    />
                  </div>
                  <Input
                    label="SKU"
                    value={product.sku}
                    onChange={(value) => updateProduct("sku", value)}
                    placeholder="EDYELL-C9"
                  />

                  <Input
                    label="Slug"
                    value={product.slug}
                    onChange={(value) => updateProduct("slug", value)}
                    placeholder="edyell-c9-intercom"
                  />

                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-[#333]">
                      Category *
                    </label>

                    <select
                      value={product.category}
                      onChange={(e) =>
                        updateProduct("category", e.target.value)
                      }
                      className="h-[44px] w-full rounded-[4px] border border-[#ddd] bg-white px-3 text-[13px] outline-none focus:border-[#DA291C]"
                    >
                      <option value="">Select Category</option>

                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}

                        </option>
                      ))}
                    </select>
                  </div>

                  {/* <Toggle
                    label="Accessory Available"
                    checked={Boolean(product.accessoryAvailable)}
                    onChange={(value) =>
                      updateProduct("accessoryAvailable", value)
                    }
                  /> */}
                </div>
              </Section>

              {/* PRICING */}

              <Section
                title="Pricing & Inventory"
                description="Set the regular product price here. Add pack and color prices in Pack Options below."
              >
                <div className="mb-5 flex items-center justify-between rounded border border-[#e5e5e5] bg-[#fafafa] px-4 py-3">
                  <span className="text-[12px] font-semibold text-[#333]">
                    Single Pack Price
                  </span>
                  <span className="text-[15px] font-semibold">
                    ₹{singlePackPrice.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* <Input
                    label="Product Price *"
                    type="number"
                    min="0"
                    step="0.01"
                    value={product.price}
                    onChange={(value) => updateProduct("price", value)}
                    placeholder="999"
                  />

                  <Input
                    label="Old Price"
                    type="number"
                    value={product.oldPrice}
                    onChange={(value) => updateProduct("oldPrice", value)}
                    placeholder="1299"
                  /> */}

                  {product.packOptions.length === 0 && (
                    <Input
                      label="Stock Quantity"
                      type="number"
                      min="0"
                      step="1"
                      value={product.stock}
                      onChange={(value) => updateProduct("stock", value)}
                      placeholder="100"
                    />
                  )}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2"></div>

                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-5">
                  <Toggle
                    label="Out of Stock"
                    checked={product.outOfStock}
                    onChange={(value) => updateProduct("outOfStock", value)}
                  />

                  <Toggle
                    label={product.saleLabel}
                    checked={product.sale}
                    onChange={(value) => updateProduct("sale", value)}
                  />

                  <Toggle
                    label={product.hotLabel}
                    checked={product.hot}
                    onChange={(value) => updateProduct("hot", value)}
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <Input
                    label="On Sale Text (max 7 characters)"
                    value={product.saleLabel}
                    onChange={(value) => updateProduct("saleLabel", value)}
                    placeholder="Sale"
                    maxLength={7}
                  />

                  <Input
                    label="Hot Text (max 7 characters)"
                    value={product.hotLabel}
                    onChange={(value) => updateProduct("hotLabel", value)}
                    placeholder="HOT"
                    maxLength={7}
                  />
                </div>
              </Section>

              <Section
                title="Pack Options"
                description="Set stock for each pack, or set stock separately for each color when a pack has color options."
              >
                <div className="space-y-5">
                  {product.packOptions.map((option, packIndex) => (
                    <div
                      key={option._id || packIndex}
                      className="rounded border border-[#e5e5e5] p-4"
                    >
                      <div
                        className={`grid grid-cols-1 items-end gap-3 ${
                          option.colors.length === 0

                            ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_44px]"
                            : "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_44px]"
                        }`}
                      >
                        <Input
                          label="Pack Name"
                          value={option.name}
                          onChange={(value) =>
                            updatePackOption(packIndex, "name", value)
                          }
                          placeholder="Single"
                        />
                        <Input
                          label="Pack Price (₹, if no colors)"
                          type="number"
                          min="0"
                          step="0.01"
                          value={option.price}
                          onChange={(value) =>
                            updatePackOption(packIndex, "price", value)
                          }
                          placeholder="Uses product price"
                        />
                        <Input
                          label="Pack Old Price (₹)"
                          type="number"
                          min="0"
                          step="0.01"
                          value={option.oldPrice}
                          onChange={(value) =>
                            updatePackOption(packIndex, "oldPrice", value)
                          }
                          placeholder="Optional"
                        />
                        {option.colors.length === 0 && (
                          <Input
                            label="Stock Quantity"
                            type="number"
                            min="0"
                            step="1"
                            value={option.stock}
                            onChange={(value) =>
                              updatePackOption(packIndex, "stock", value)
                            }
                            placeholder="100"
                          />
                        )}
                        <button
                          type="button"
                          aria-label={`Remove ${option.name || "pack"} option`}
                          onClick={() => removePackOption(packIndex)}
                          className="flex h-[44px] items-center justify-center bg-red-50 text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {option.image && (
                          <img
                            src={option.image}
                            alt={`${option.name || "Pack"} pack`}
                            className="h-16 w-16 rounded border border-[#e5e5e5] bg-white object-contain"
                          />
                        )}
                        <label className="cursor-pointer border border-[#ddd] px-4 py-2 text-[12px] hover:border-black">
                          {option.image
                            ? "Change pack image"
                            : "Upload pack image"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={uploading}
                            onChange={(event) => {
                              uploadVariantImage(
                                event.target.files?.[0],
                                (url) =>
                                  updatePackOption(packIndex, "image", url),
                              );
                              event.target.value = "";
                            }}
                          />
                        </label>
                        {option.image && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePackOption(packIndex, "image", "")
                            }
                            className="text-[12px] text-red-500 hover:underline"
                          >
                            Remove pack image
                          </button>
                        )}
                      </div>

                      <div className="mt-4 space-y-3">
                        {option.colors.map((color, colorIndex) => (
                          <div
                            key={color._id || colorIndex}
                            className="grid grid-cols-1 items-end gap-3 rounded bg-[#fafafa] p-3 md:grid-cols-[minmax(0,1fr)_70px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_44px]"
                          >
                            <Input
                              label="Color Name"
                              value={color.name}
                              onChange={(value) =>
                                updatePackColor(
                                  packIndex,
                                  colorIndex,
                                  "name",
                                  value,
                                )
                              }
                              placeholder="Red"
                            />
                            <div>
                              <label className="mb-2 block text-[12px] font-semibold">
                                Color
                              </label>
                              <input
                                type="color"
                                value={color.value || "#000000"}
                                onChange={(event) =>
                                  updatePackColor(
                                    packIndex,
                                    colorIndex,
                                    "value",
                                    event.target.value,
                                  )
                                }
                                className="h-[44px] w-full cursor-pointer"
                              />
                            </div>

                            
                            <Input
                              label="Selling Price (₹)"
                              type="number"
                              min="0"
                              step="0.01"
                              value={color.price}
                              onChange={(value) =>
                                updatePackColor(
                                  packIndex,
                                  colorIndex,
                                  "price",
                                  value,
                                )
                              }
                              placeholder="250"
                            />
                            <Input
                              label="Old Price (₹)"
                              type="number"
                              min="0"
                              step="0.01"
                              value={color.oldPrice}
                              onChange={(value) =>
                                updatePackColor(
                                  packIndex,
                                  colorIndex,
                                  "oldPrice",
                                  value,
                                )
                              }
                              placeholder="Optional"
                            />
                            <Input
                              label="Stock Quantity"
                              type="number"
                              min="0"
                              step="1"
                              value={color.stock}
                              onChange={(value) =>
                                updatePackColor(
                                  packIndex,
                                  colorIndex,
                                  "stock",
                                  value,
                                )
                              }
                              placeholder="100"
                            />
                            <div>
                              <span className="mb-2 block text-[12px] font-semibold">
                                Color Image
                              </span>
                              {color.image && (
                                <img
                                  src={color.image}
                                  alt={`${color.name || "Color"} ${option.name || "pack"}`}
                                  className="mb-2 h-12 w-12 rounded border border-[#e5e5e5] bg-white object-contain"
                                />
                              )}
                              <label className="block cursor-pointer text-[12px] underline hover:text-[#DA291C]">
                                {color.image ? "Change image" : "Upload image"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={uploading}
                                  onChange={(event) => {
                                    uploadVariantImage(
                                      event.target.files?.[0],
                                      (url) =>
                                        updatePackColor(
                                          packIndex,
                                          colorIndex,
                                          "image",
                                          url,
                                        ),
                                    );
                                    event.target.value = "";
                                  }}
                                />
                              </label>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${color.name || "color"} from ${option.name || "pack"}`}
                              onClick={() =>
                                removePackColor(packIndex, colorIndex)
                              }
                              className="flex h-[44px] items-center justify-center bg-red-50 text-red-500"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                      
                        type="button"
                        onClick={() => addPackColor(packIndex)}
                        className="mt-3 flex items-center gap-2 border border-[#ddd] px-4 py-2 text-[12px] hover:border-black"
                      >
                        <Plus size={14} />
                        Add Color
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addPackOption}
                  className="mt-4 flex items-center gap-2 border border-[#ddd] px-4 py-2 text-[12px] hover:border-black"
                >
                  <Plus size={14} />
                  Add Pack Option
                </button>
              </Section>

              {/* IMAGES */}

              <Section
                title="Product Images"
                description="Upload product gallery images. Drag images to change their order."
              >
                <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-[6px] border-2 border-dashed border-[#ccc] bg-[#fafafa] hover:border-[#DA291C]">
                  <Upload size={28} className="text-[#888]" />

                  <p className="mt-3 text-[13px] font-medium">
                    {uploading
                      ? "Uploading..."
                      : "Click to upload product images"}
                  </p>

                  <p className="mt-1 text-[11px] text-[#999]">PNG, JPG, WEBP</p>

                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => uploadImages(e.target.files)}
                  />
                </label>

                {product.images.length > 0 && (
                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {product.images.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        draggable
                        onDragStart={(event) =>
                          startImageDrag(event, "images", index)
                        }
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragOverImage({ field: "images", index });
                        }}
                        onDrop={(event) => dropImage(event, "images", index)}
                        onDragEnd={finishImageDrag}
                        className={`group relative cursor-grab overflow-hidden border bg-[#f7f7f7] active:cursor-grabbing ${
                          dragOverImage?.field === "images" &&
                          dragOverImage.index === index
                            ? "border-2 border-[#DA291C]"
                            : "border-[#ddd]"
                        } ${
                          draggedImage?.field === "images" &&
                          draggedImage.index === index
                            ? "opacity-50"
                            : ""
                        }`}
                      >
                        <img
                          src={image}
                          alt=""
                          className="h-[160px] w-full object-contain"
                        />

                        {product.mainImage === image && (
                          <div className="absolute left-2 top-2 bg-[#DA291C] px-2 py-1 text-[9px] text-white">
                            MAIN IMAGE
                          </div>
                        )}

                        <div className="absolute inset-x-0 bottom-0 flex gap-1 bg-black/70 p-2 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => updateProduct("mainImage", image)}
                            className="flex-1 bg-white py-2 text-[9px]"
                          >
                            Set Main
                          </button>

                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="bg-[#DA291C] px-3 text-white"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Section>

              {/* FREQUENTLY BOUGHT TOGETHER */}

              <Section
                title="Frequently Bought Together"
                description="Choose products from your catalog and optionally upload custom bundle images."
              >
                <div className="mb-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#333]">
                        Products to show
                      </h3>
                      <p className="mt-1 text-[11px] text-[#999]">
                        {selectedFrequentlyBoughtIds.length} selected
                      </p>
                    </div>
                    <input
                      type="search"
                      value={frequentlyBoughtSearch}
                      onChange={(event) =>
                        setFrequentlyBoughtSearch(event.target.value)
                      }
                      placeholder="Search products"
                      aria-label="Search frequently bought products"
                      className="h-[38px] w-full rounded-[4px] border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C] sm:w-[240px]"
                    />
                  </div>

                  <div className="max-h-[280px] overflow-y-auto rounded-[4px] border border-[#e5e5e5]">
                    {availableFrequentlyBoughtProducts.length ? (
                      availableFrequentlyBoughtProducts.map((item) => {
                        const id = String(item._id);
                        const checked =
                          selectedFrequentlyBoughtIds.includes(id);

                        return (
                          <label
                            key={id}
                            className="flex cursor-pointer items-center gap-3 border-b border-[#eee] px-3 py-3 last:border-b-0 hover:bg-[#fafafa]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFrequentlyBoughtProduct(id)}
                              disabled={item.active === false && !checked}
                              className="h-4 w-4 accent-[#DA291C]"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[12px] font-medium text-[#222]">
                                {item.name}
                              </span>
                              <span className="mt-1 block truncate text-[10px] text-[#888]">
                                {item.active === false
                                  ? "Inactive"
                                  : item.sku ||
                                    item.category?.name ||
                                    "Product"}
                              </span>
                            </span>
                            <span className="text-[11px] text-[#555]">
                              ₹{Number(item.price || 0).toFixed(2)}
                            </span>
                            {item.active === false && !checked && (
                              <span className="text-[10px] text-[#999]">
                                Not selectable
                              </span>
                            )}
                          </label>
                        );
                      })
                    ) : (
                      <p className="px-3 py-5 text-center text-[12px] text-[#888]">
                        No products found.
                      </p>
                    )}
                  </div>
                </div>
              </Section>

              {/* 
    PRODUCT DETAIL IMAGES
 */}

              <Section
                title="Product Detail Images"
                description="Upload the large product detail banners shown on the single product page. Drag images to change their order."
              >
                <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-[6px] border-2 border-dashed border-[#ccc] bg-[#fafafa] transition hover:border-[#DA291C]">
                  <Upload size={28} className="text-[#888]" />

                  <p className="mt-3 text-[13px] font-medium">
                    {uploading
                      ? "Uploading..."
                      : "Click to upload product detail images"}
                  </p>

                  <p className="mt-1 text-[11px] text-[#999]">
                    Upload the images in the order you want them displayed
                  </p>

                  <p className="mt-1 text-[10px] text-[#aaa]">PNG, JPG, WEBP</p>

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      uploadDetailImages(e.target.files);

                      // Allow selecting the same file again
                      e.target.value = "";
                    }}
                  />
                </label>

                {/* PREVIEW */}

                {product.detailImages?.length > 0 && (
                  <div className="mt-5 space-y-4">
                    {product.detailImages.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        draggable
                        onDragStart={(event) =>
                          startImageDrag(event, "detailImages", index)
                        }
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragOverImage({ field: "detailImages", index });
                        }}
                        onDrop={(event) =>
                          dropImage(event, "detailImages", index)
                        }
                        onDragEnd={finishImageDrag}
                        className={`group relative cursor-grab overflow-hidden border bg-[#f7f7f7] active:cursor-grabbing ${
                          dragOverImage?.field === "detailImages" &&
                          dragOverImage.index === index
                            ? "border-2 border-[#DA291C]"
                            : "border-[#ddd]"
                        } ${
                          draggedImage?.field === "detailImages" &&
                          draggedImage.index === index
                            ? "opacity-50"
                            : ""
                        }`}
                      >
                        {/* IMAGE NUMBER */}

                        <div className="absolute left-3 top-3 z-10 bg-black px-2 py-1 text-[9px] font-medium text-white">
                          IMAGE {index + 1}
                        </div>

                        {/* IMAGE */}

                        <img
                          src={image}
                          alt={`Product detail ${index + 1}`}
                          className="block max-h-[500px] w-full object-contain"
                        />

                        {/* DELETE */}

                        <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => removeDetailImage(index)}
                            aria-label={`Remove detail image ${index + 1}`}
                            className="flex h-8 w-8 items-center justify-center bg-[#DA291C] text-white"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* EMPTY STATE */}

                {!product.detailImages?.length && (
                  <div className="mt-4 border border-dashed border-[#ddd] p-6 text-center">
                    <ImageIcon size={28} className="mx-auto text-[#ccc]" />

                    <p className="mt-2 text-[11px] text-[#999]">
                      No detail images uploaded yet , click above to upload
                      product detail images.
                    </p>
                  </div>
                )}
              </Section>

              {/* FILTERS */}

              {/* <h2 className="text-[18px] font-semibold text-[#333]">
                {" "}
                Add Specifications
              </h2>

              <div className="space-y-3">
                {product.specificationGroups.map((group) => (
                  <CheckboxGroup
                    key={group.id}
                    title={group.title}
                    options={group.options}
                    values={group.values}
                    onChange={(values) =>
                      updateSpecificationGroup(group.id, { values })
                    }
                    onOptionsChange={(options) =>
                      updateSpecificationGroup(group.id, { options })
                    }
                    onTitleChange={(title) =>
                      updateSpecificationGroupTitle(group.id, title)
                    }
                    onDeleteGroup={() => deleteSpecificationGroup(group.id)}
                  />
                ))}

                <div className="flex gap-2 border border-dashed border-[#ddd] p-3">
                  <input
                    type="text"
                    value={newSpecificationGroupTitle}
                    onChange={(event) =>
                      setNewSpecificationGroupTitle(event.target.value)
                    }
                    placeholder="Add specification heading"
                    aria-label="Add specification heading"
                    className="h-[38px] min-w-0 flex-1 border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C]"
                  />
                  <button
                    type="button"
                    onClick={addSpecificationGroup}
                    disabled={!newSpecificationGroupTitle.trim()}
                    className="flex h-[38px] shrink-0 items-center gap-1 bg-black px-3 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={14} />
                    Add heading
                  </button>
                </div>
              </div> */}

              {/* DESCRIPTION */}

              <Section
                title="Product Content"
                description="Add product description and marketing content."
              >
                <div className="space-y-5 ">
                  <RichTextEditor
                    label="Description"
                    value={product.shortDescription}
                    onChange={(value) =>
                      updateProduct("shortDescription", value)
                    }
                    placeholder="Enter a formatted product description..."
                  />
                </div>
              </Section>

              {/* <Section
                title="Product Features"
                description="Add feature bullet points."
              >
                <DynamicArray
                  items={product.features}
                  onAdd={() => addArrayItem("features")}
                  onUpdate={(index, value) =>
                    updateArrayItem("features", index, value)
                  }
                  onRemove={(index) => removeArrayItem("features", index)}
                  placeholder="50mm Graphene Vibrating Unit"
                />
              </Section> */}

              {/* INCLUDED */}

              <Section
                title="What's Included"
                description="Products/accessories included in the box."
              >
                <RichTextEditor
                  label="Included items"
                  value={getWhatsIncludedEditorValue(product.whatsIncluded)}
                  onChange={(value) =>
                    updateProduct("whatsIncluded", value ? [value] : [])
                  }
                  placeholder="Add the products and accessories included in the box..."
                />
              </Section>

              {/* SPECIFICATIONS */}

              <Section
                title="Customer Reviews"
                description="Approve, reject, edit, or delete customer ratings before they appear on the storefront."
              >
                <div className="space-y-4">
                  {product.reviews.length === 0 && (
                    <p className="text-[12px] text-[#888]">No reviews yet.</p>
                  )}

                  {product.reviews.map((review, index) => (
                    <div
                      key={review._id || index}
                      className="border border-[#eee] p-4"
                    >
                      <div className="grid gap-3 md:grid-cols-[1fr_1fr_90px_120px_40px]">
                        <input
                          value={review.name || ""}
                          onChange={(event) =>
                            updateReview(index, "name", event.target.value)
                          }
                          placeholder="Name"
                          className="h-[40px] rounded border border-[#ddd] px-3 text-[12px] outline-none"
                        />
                        <input
                          value={review.text || ""}
                          onChange={(event) =>
                            updateReview(index, "text", event.target.value)
                          }
                          placeholder="Review"
                          className="h-[40px] rounded border border-[#ddd] px-3 text-[12px] outline-none"
                        />
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={review.rating || 5}
                          onChange={(event) =>
                            updateReview(
                              index,
                              "rating",
                              Number(event.target.value),
                            )
                          }
                          className="h-[40px] rounded border border-[#ddd] px-3 text-[12px] outline-none"
                        />
                        <select
                          value={review.status || "pending"}
                          onChange={(event) =>
                            updateReview(index, "status", event.target.value)
                          }
                          className="h-[40px] rounded border border-[#ddd] bg-white px-3 text-[12px] outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeReview(index)}
                          className="flex h-[40px] items-center justify-center bg-red-50 text-red-500"
                          aria-label="Delete review"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {review.email && (
                        <p className="mt-2 text-[11px] text-[#888]">
                          {review.email}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </Section>

              {/* SEO */}

              <Section
                title="SEO"
                description="Search engine optimization information."
              >
                <div className="space-y-5">
                  <Input
                    label="Meta Title"
                    value={product.metaTitle}
                    onChange={(value) => updateProduct("metaTitle", value)}
                    placeholder="EDYELL C9 Motorcycle Bluetooth Intercom"
                  />

                  <TextArea
                    label="Meta Description"
                    value={product.metaDescription}
                    onChange={(value) =>
                      updateProduct("metaDescription", value)
                    }
                    placeholder="Buy EDYELL C9 motorcycle Bluetooth intercom..."
                    rows={4}
                  />
                </div>
              </Section>
            </div>

            {/* 
                RIGHT SIDEBAR
        */}

            <div className="space-y-6">
              {/* PUBLISH */}

              <Section title="Publish">
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="flex h-[46px] w-full items-center justify-center gap-2 bg-[#DA291C] text-[13px] font-medium text-white hover:bg-[#b91f15] disabled:opacity-50"
                >
                  <Save size={16} />

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Product"
                      : "Publish Product"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-3 h-[44px] w-full border border-[#ddd] bg-white text-[12px]"
                >
                  Cancel
                </button>
              </Section>

              {/* PRODUCT PREVIEW */}

              <Section title="Product Preview">
                <div className="overflow-hidden border border-[#eee]">
                  <div className="relative aspect-square bg-[#f7f7f7]">
                    {product.mainImage ? (
                      <img
                        src={product.mainImage}
                        alt=""
                        className="h-full w-full object-contain p-8"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#aaa]">
                        <ImageIcon size={40} />
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="text-[9px] text-[#DA291C]">
                      {product.sale && (product.saleLabel || "Sale")}{" "}
                      {product.hot && (product.hotLabel || "HOT")}
                    </p>

                    <h3 className="mt-1 text-[13px] font-medium">
                      {product.name || "Product Name"}
                    </h3>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[15px] font-semibold">
                        ₹{singlePackPrice.toFixed(2)}
                      </span>
                      <span className="text-[11px] text-[#777]">
                        Single pack
                      </span>

                      {Number(product.oldPrice || 0) > 0 && (
                        <span className="text-[11px] text-[#999] line-through">
                          ₹{Number(product.oldPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Section>

              {/* DISPLAY ORDER */}

              <Section title="Display Order">
                <Input
                  label="Order"
                  type="number"
                  value={product.displayOrder}
                  onChange={(value) => updateProduct("displayOrder", value)}
                  placeholder="0"
                />

                <p className="mt-2 text-[10px] text-[#999]">
                  Lower numbers appear first.
                </p>
              </Section>
            </div>
          </div>
        </div>
      )}

      {/* 
          PRODUCT LIST
    */}

      <div className="rounded-[6px] border border-[#e5e5e5] bg-white">
        {/* LIST HEADER */}

        <div className="flex flex-col justify-between gap-4 border-b border-[#eee] px-5 py-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-[17px] font-semibold">All Products</h2>

            <p className="mt-1 text-[11px] text-[#999]">
              {products.length} products
            </p>
          </div>

          <div className="relative w-full md:w-[280px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]"
            />

            <input
              value={search}
              onChange={(e) => {
  setSearch(e.target.value);
  setCurrentPage(1);
}}
              placeholder="Search products..."
              className="h-[38px] w-full border border-[#ddd] pl-9 pr-3 text-[12px] outline-none focus:border-[#DA291C]"
            />
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="p-10 text-center text-[13px] text-[#999]">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={40} className="mx-auto text-[#ccc]" />

            <p className="mt-3 text-[14px] font-medium">No products found</p>

            <p className="mt-1 text-[11px] text-[#999]">
              Add your first product.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-[#eee] text-left">
                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Product
                  </th>


                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Category
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Price
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Stock
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Status
                  </th>

                  <th className="px-5 py-4 text-[10px] uppercase text-[#999]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedProducts.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-[#f2f2f2] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/product/${item.slug || item._id}`}
                          className="h-[55px] w-[55px] shrink-0 bg-[#f7f7f7]"
                        >
                          {item.mainImage || item.images?.[0] ? (
                            <img
                              src={item.mainImage || item.images?.[0]}
                              alt={item.name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <ImageIcon size={18} className="text-[#ccc]" />
                            </div>
                          )}
                        </Link>

                        <div>
                          <Link
                            href={`/product/${item.slug || item._id}`}
                            className="max-w-[260px] truncate text-[12px] font-medium hover:text-[#DA291C] transition-colors"
                          >
                          {item.sku || "-"}
                          </Link>

                          {item.hot && (
                            <span className="text-[9px] text-[#DA291C]">
                              {item.hotLabel || "HOT"}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                 

                    <td className="px-5 py-4 text-[11px] text-[#555]">
                      {item.category?.name || "-"}
                    </td>

                    <td className="px-5 py-4 text-[12px] font-medium">
                      ₹
                      {getColorPrice(
                        item,
                        getAvailableColors(item, "Single")[0] || null,
                        "Single",
                      ).toFixed(2)}
                    </td>

                    <td className="px-5 py-4 text-[11px]">
                      {item.trackInventory ? (
                        (() => {
                          const stocks = getProductStocks(item).map((stock) =>
                            Number(stock || 0),
                          );
                          const totalStock = stocks.reduce(
                            (total, stock) => total + stock,
                            0,
                          );
                          const leastStock = Math.min(...stocks);

                          return (
                            <div className="flex flex-col gap-1">
                              <span>
                                <span className="text-[#777]">Total:</span>{" "}
                                <span className="font-medium text-[#222]">
                                  {totalStock}
                                </span>
                              </span>
                              <span>
                                <span className="text-[#777]">Least:</span>{" "}
                                <span className={leastStock === 0 ? "font-medium text-[#DA291C]" : "font-medium text-[#222]"}>
                                  {leastStock}
                                </span>
                              </span>
                            </div>
                          );
                        })()
                      ) : (
                        "Unlimited"
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={item.active ? "active" : "hidden"}
                        onChange={(event) =>
                          handleStatusChange(item, event.target.value)
                        }
                        disabled={updatingStatusIds.includes(String(item._id))}
                        aria-label={`Change status for ${item.name}`}
                        className={`rounded-full border px-3 py-1 text-[9px] font-medium outline-none disabled:cursor-wait disabled:opacity-60 ${
                          item.active
                            ? "border-green-200 bg-green-50 text-green-600"
                            : "border-gray-200 bg-gray-100 text-gray-500"
                        }`}
                      >
                        <option value="active">Active</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="flex h-[32px] w-[65px] items-center justify-center gap-1.5 border border-[#ddd] text-sm transition-colors hover:border-black"
                        >
                          <span>Edit</span>
                          <Pencil size={13} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="flex h-[32px] w-[32px] items-center justify-center border border-red-100 bg-red-50 text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
                </div>
        )}

        {/* PAGINATION */}

        {!loading && filteredProducts.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#eee] px-5 py-4 sm:flex-row">

            <p className="text-[11px] text-[#888]">
              Showing {startItem}-{endItem} of {filteredProducts.length} products
            </p>

            <div className="flex items-center gap-1">

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.max(prev - 1, 1))
                }
                disabled={currentPage === 1}
                className="h-[34px] border border-[#ddd] px-3 text-[11px] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`h-[34px] min-w-[34px] border text-[11px] ${
                    currentPage === page
                      ? "border-[#DA291C] bg-[#DA291C] text-white"
                      : "border-[#ddd] text-[#555] hover:border-[#DA291C]"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(prev + 1, totalPages)
                  )
                }
                disabled={currentPage === totalPages}
                className="h-[34px] border border-[#ddd] px-3 text-[11px] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// TOGGLE

function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between rounded border border-[#eee] p-3">
      <span className="text-[11px] text-[#555]">{label}</span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`flex items-center gap-2 rounded-full transition ${
          checked ? "text-[#DA291C]" : "text-[#777]"
        }`}
      >
        <span className="text-[10px] font-semibold">
          {checked ? "Yes" : "No"}
        </span>
        <span
          aria-hidden="true"
          className={`relative h-5 w-9 rounded-full transition ${
            checked ? "bg-[#DA291C]" : "bg-[#ccc]"
          }`}
        >
          <span
            className={`absolute top-[3px] h-3.5 w-3.5 rounded-full bg-white transition ${
              checked ? "left-[18px]" : "left-[3px]"
            }`}
          />
        </span>
      </button>
    </div>
  );
}

//
// DYNAMIC ARRAY
//

function DynamicArray({ items, onAdd, onUpdate, onRemove, placeholder }) {
  return (
    <div>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={item}
              onChange={(e) => onUpdate(index, e.target.value)}
              placeholder={placeholder}
              className="h-[42px] flex-1 border border-[#ddd] px-3 text-[12px] outline-none focus:border-[#DA291C]"
            />

            <button
              type="button"
              onClick={() => onRemove(index)}
              className="flex h-[42px] w-[42px] items-center justify-center bg-red-50 text-red-500"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-4 flex items-center gap-2 border border-[#ddd] px-4 py-2 text-[12px]"
      >
        <Plus size={14} />
        Add Item
      </button>
    </div>
  );
}
