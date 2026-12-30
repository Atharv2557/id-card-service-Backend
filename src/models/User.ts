import {
    Model,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    CreationOptional
} from "sequelize";

import sequelize from "../config/database";

class User extends Model<
    InferAttributes<User, { omit: "createdAt" | "updatedAt" }>,
    InferCreationAttributes<User, { omit: "createdAt" | "updatedAt" }>
> {

    declare id: CreationOptional<number>;

    declare name: string;

    declare email: string;

    declare password: string;

    declare role: "ADMIN" | "CLIENT";

    declare isActive: CreationOptional<boolean>;

    declare createdAt: CreationOptional<Date>;

    declare updatedAt: CreationOptional<Date>;

}

User.init({

    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },

    email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
    },

    password: {
        type: DataTypes.STRING,
        allowNull: false
    },

    role: {
        type: DataTypes.ENUM("ADMIN", "CLIENT"),
        allowNull: false,
        defaultValue: "CLIENT"
    },

    isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }

}, {

    sequelize,

    tableName: "users",

    timestamps: true

});

export default User;