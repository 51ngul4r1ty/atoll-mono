// externals
import { Model, DataTypes, Deferrable } from "sequelize";

// data access
import { sequelize } from "../connection";
import { BacklogItemPartDataModel } from "./BacklogItemPartDataModel";
import { BacklogItemTaskDataModel } from "./BacklogItemTaskDataModel";

// utils
import restoreSequelizeAttributesOnClass from "../sequelizeModelHelpers";

export class BacklogItemPartTaskDataModel extends Model {
    public id!: string;
    public backlogitempartId!: string;
    public backlogitemtaskId!: string;
    readonly createdAt!: Date;
    readonly updatedAt!: Date;
    readonly version: number;
    constructor(...args) {
        super(...args);
        restoreSequelizeAttributesOnClass(new.target, this);
    }
}

BacklogItemPartTaskDataModel.init(
    {
        id: {
            type: DataTypes.STRING(32),
            primaryKey: true
        },
        backlogitempartId: {
            type: DataTypes.STRING(32),
            allowNull: false,
            primaryKey: false,
            references: {
                model: "backlogitempart",
                key: "id",
                deferrable: Deferrable.INITIALLY_DEFERRED as any
            },
            get: function () {
                return this.getDataValue("backlogitempartId");
            }
        },
        backlogitemtaskId: {
            type: DataTypes.STRING(32),
            allowNull: false,
            primaryKey: false,
            references: {
                model: "backlogitemtask",
                key: "id",
                deferrable: Deferrable.INITIALLY_DEFERRED as any
            },
            get: function () {
                return this.getDataValue("backlogitemtaskId");
            }
        }
    },
    {
        modelName: "backlogitemparttask",
        freezeTableName: true,
        paranoid: false,
        timestamps: true,
        version: true,
        sequelize
    }
);

BacklogItemPartDataModel.hasMany(BacklogItemPartTaskDataModel, { foreignKey: "backlogitempartId" });
BacklogItemPartTaskDataModel.belongsTo(BacklogItemPartDataModel, { foreignKey: "backlogitempartId" });

BacklogItemTaskDataModel.hasMany(BacklogItemPartTaskDataModel, { foreignKey: "backlogitemtaskId" });
BacklogItemPartTaskDataModel.belongsTo(BacklogItemTaskDataModel, { foreignKey: "backlogitemtaskId" });
