import mongoose from "mongoose";

const SpecificationOptionsSchema = new mongoose.Schema(
  {
    communicationMode: { type: [String], default: undefined },
    numberOfUsers: { type: [String], default: undefined },
    bluetoothVersion: { type: [String], default: undefined },
    processorChip: { type: [String], default: undefined },
    batteryCapacity: { type: [String], default: undefined },
    waterproofRating: { type: [String], default: undefined },
    otherFunctions: { type: [String], default: undefined },
  },
  { _id: false },
);

const SpecificationGroupSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    field: { type: String, default: "", trim: true },
    title: { type: String, required: true, trim: true },
    options: { type: [String], default: [] },
    values: { type: [String], default: [] },
  },
  { _id: false },
);

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    subtitle: {
      type: String,
      default: "",
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    

    sku: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

   
    // PRICING
   
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    singlePackPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    dualPackPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    packOptions: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },

        price: {
          type: Number,
          min: 0,
          default: null,
        },

        oldPrice: {
          type: Number,
          min: 0,
          default: null,
        },

        stock: {
          type: Number,
          min: 0,
          default: undefined,
          validate: Number.isInteger,
        },

        image: {
          type: String,
          default: "",
        },

        colors: [
          {
            name: {
              type: String,
              default: "",
              trim: true,
            },

            value: {
              type: String,
              default: "#000000",
            },

            image: {
              type: String,
              default: "",
            },

            price: {
              type: Number,
              min: 0,
              default: undefined,
            },

            oldPrice: {
              type: Number,
              min: 0,
              default: null,
            },

            stock: {
              type: Number,
              min: 0,
              default: undefined,
              validate: Number.isInteger,
            },
          },
        ],
      },
    ],

    oldPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    sale: {
      type: Boolean,
      default: false,
    },

    saleLabel: {
      type: String,
      default: "Sale",
      trim: true,
      maxlength: 7,
    },

   
    // INVENTORY
 

    stock: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger,
    },

    trackInventory: {
      type: Boolean,
      default: true,
    },

    outOfStock: {
      type: Boolean,
      default: false,
    },

 
    // STATUS


    active: {
      type: Boolean,
      default: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    hot: {
      type: Boolean,
      default: false,
    },

    hotLabel: {
      type: String,
      default: "HOT",
      trim: true,
      maxlength: 7,
    },

   
    // IMAGES
  

    images: [
      {
        type: String,
      },
    ],







detailImages: {
  type: [String],
  default: [],
},



    mainImage: {
      type: String,
      default: "",
    },

    frequentlyBoughtImages: [
      {
        type: String,
      },
    ],

    frequentlyBoughtProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],

    // COLORS
    

    colors: [
      {
        name: {
          type: String,
          default: "",
        },

        value: {
          type: String,
          default: "#000000",
        },

        image: {
          type: String,
          default: "",
        },

        price: {
          type: Number,
          min: 0,
          default: undefined,
        },

        oldPrice: {
          type: Number,
          min: 0,
          default: null,
        },

        stock: {
          type: Number,
          min: 0,
          default: undefined,
          validate: Number.isInteger,
        },
      },
    ],

   
    // PRODUCT FILTERS
    // These match your storefront filters
   

    communicationMode: {
      type: [String],
      default: [],
    },

    numberOfUsers: {
      type: [String],
      default: [],
    },

    bluetoothVersion: {
      type: [String],
      default: [],
    },

    processorChip: {
      type: [String],
      default: [],
    },

    batteryCapacity: {
      type: [String],
      default: [],
    },

    waterproofRating: {
      type: [String],
      default: [],
    },

    otherFunctions: {
      type: [String],
      default: [],
    },

    specificationOptions: {
      type: SpecificationOptionsSchema,
      default: undefined,
    },

    specificationGroups: {
      type: [SpecificationGroupSchema],
      default: undefined,
    },

    
    // CONTENT
  

    shortDescription: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },

    pack: {
      type: String,
      default: "Single",
      trim: true,
    },

    accessoryAvailable: {
      type: Boolean,
      default: false,
    },

    features: [
      {
        type: String,
      },
    ],

    whatsIncluded: [
      {
        type: String,
      },
    ],

  
    // SPECIFICATIONS
    

    specifications: [
      {
        label: {
          type: String,
          default: "",
        },

        value: {
          type: String,
          default: "",
        },
      },
    ],

    reviews: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },

        email: {
          type: String,
          default: "",
          trim: true,
        },

        text: {
          type: String,
          required: true,
          trim: true,
        },

        photo: {
          type: String,
          default: "",
          trim: true,
        },

        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },

        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },

        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    
    // SEO
    

    metaTitle: {
      type: String,
      default: "",
    },

    metaDescription: {
      type: String,
      default: "",
    },

 
    // SORTING


    displayOrder: {
      type: Number,
      default: 0,
    },
  },

  {
    timestamps: true,
  }
);

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);