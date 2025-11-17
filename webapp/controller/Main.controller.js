sap.ui.define(
    [
        "com/watmobilite/goexpenseonay/controller/BaseController",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/Fragment",
        "sap/m/MessageBox",
        "sap/ui/core/BusyIndicator",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "com/watmobilite/goexpenseonay/controller/ApproveListDialog",
        "com/watmobilite/goexpenseonay/model/formatter",
    ],
    function (
        BaseController,
        JSONModel,
        Fragment,
        MessageBox,
        BusyIndicator,
        Filter,
        FilterOperator,
        ApproveListDialog,
        formatter
    ) {
        "use strict";

        return BaseController.extend(
            "com.golive.goexpenseonay.controller.Main",
            {
                formatter: formatter,
                onInit: function () {
                    this.oDataModel = this.getOwnerComponent().getModel("oDataModel");
                    this._initMainModel();
                },

                _initMainModel: function () {
                    var oModel = new JSONModel({
                        approveList: [],
                        ApproveListAvansItems: [],
                        RedNote: "",
                        isAvansList: "",
                        isSeyKalemList: "",
                        isSeyList: "",
                        isMasrafList: "",
                        isMasrafKalemList: "",
                    });

                    oModel.setSizeLimit(999999);
                    this.setModel(oModel, "main");
                    this.getApproveDatas();
                    //this.getRaporList();
                },

                getApproveDatas: function () {
                    this.getView().byId("approverTable").removeSelections(true)
                    var filters = [];
                    var filter = new Filter("IBname", FilterOperator.EQ, "");
                    filters.push(filter);
                    BusyIndicator.show(0);
                    this.oDataModel.read("/OnayBekleyenSet", {
                        urlParameters: {
                            $expand: "OnayBekleyenListSet",
                        },
                        filters: filters,
                        success: function (odata) {
                            BusyIndicator.hide(0);
                            this.getView().getModel("main").setProperty("/approveList", odata.results[0].OnayBekleyenListSet.results);
                        }.bind(this),
                        error: function (oError) {
                            BusyIndicator.hide(0);
                            try {
                                const msg = JSON.parse(oError.responseText)?.error?.message?.value
                                    || JSON.parse(oError.responseText)?.error?.message
                                    || oError.message
                                    || oError.statusText
                                    || "İşlem sırasında hata oluştu.";
                                sap.m.MessageBox.error(msg);
                            } catch (e) {
                                sap.m.MessageBox.error(oError?.message || oError?.statusText || "İşlem sırasında hata oluştu.");
                            }

                        }.bind(this)
                    });
                },

                onOnay: function () {
                    var oTable = this.getView().byId("approverTable");
                    var selectedLines = oTable.getSelectedContextPaths().length;

                    for (var i = 0; i < selectedLines; i++) {
                        var itemPath = oTable.getSelectedContextPaths()[i];

                        var seyid = this.getModel("main").getProperty(itemPath).Seyid;
                        var masrafid = this.getModel("main").getProperty(itemPath).Masrafid;
                        var avansid = this.getModel("main").getProperty(itemPath).Avansid;
                        var masrafyeri = this.getModel("main").getProperty(itemPath).MasrafYeri;

                        var filters = [];
                        var filter = new Filter("Bname", FilterOperator.EQ, "");
                        filters.push(filter);

                        filter = new Filter("Masrafid", FilterOperator.EQ, masrafid);
                        filters.push(filter);

                        filter = new Filter("Seyid", FilterOperator.EQ, seyid);
                        filters.push(filter);

                        filter = new Filter("Avansid", FilterOperator.EQ, avansid);
                        filters.push(filter);

                        filter = new Filter("Masrafyeri", FilterOperator.EQ, masrafyeri);
                        filters.push(filter);

                        filter = new Filter("Durum", FilterOperator.EQ, "02");
                        filters.push(filter);

                        BusyIndicator.show(0);
                        this.oDataModel.read("/OnayGuncelleSet", {
                            filters: filters,
                            success: function (odata) {
                                BusyIndicator.hide(0);
                                MessageBox.show(odata.results[0].EMessageText);
                                this.getApproveDatas();
                            }.bind(this),
                        });
                    }
                },

                onNoteRed: function () {
                    this.getModel("main").setProperty("/RedNote", "");

                    if (this._pValueHelpDialog === undefined) {
                        this._pValueHelpDialog = sap.ui.xmlfragment(
                            "com.golive.goexpenseonay.view.dialog.Note",
                            this
                        );
                    }

                    this._pValueHelpDialog.setModel(this.getModel("main"));
                    this.getView().addDependent(this._pValueHelpDialog);
                    this._pValueHelpDialog.open();
                },

                rejectExpense: function () {
                    var oTable = this.getView().byId("approverTable");
                    var selectedLines = oTable.getSelectedContextPaths().length;

                    for (var i = 0; i < selectedLines; i++) {
                        var itemPath = oTable.getSelectedContextPaths()[i];

                        var seyid = this.getModel("main").getProperty(itemPath).Seyid;
                        var masrafid = this.getModel("main").getProperty(itemPath).Masrafid;
                        var avansid = this.getModel("main").getProperty(itemPath).Avansid;
                        var masrafyeri = this.getModel("main").getProperty(itemPath).MasrafYeri;
                        var rednotu = this.getModel("main").getProperty("/RedNote");

                        if (rednotu !== "" && rednotu !== undefined) {
                            var filters = [];
                            var filter = new Filter("Bname", FilterOperator.EQ, "");
                            filters.push(filter);

                            filter = new Filter("Masrafid", FilterOperator.EQ, masrafid);
                            filters.push(filter);

                            filter = new Filter("Seyid", FilterOperator.EQ, seyid);
                            filters.push(filter);

                            filter = new Filter("Avansid", FilterOperator.EQ, avansid);
                            filters.push(filter);

                            filter = new Filter("Masrafyeri", FilterOperator.EQ, masrafyeri);
                            filters.push(filter);

                            filter = new Filter("Durum", FilterOperator.EQ, "04");
                            filters.push(filter);

                            filter = new Filter("RedNedeni", FilterOperator.EQ, rednotu);
                            filters.push(filter);

                            BusyIndicator.show(0);
                            this.oDataModel.read("/OnayGuncelleSet", {
                                filters: filters,
                                success: function (odata) {
                                    BusyIndicator.hide(0);
                                    MessageBox.show(odata.results[0].EMessageText);
                                    this.onCloseNote();
                                    this.getApproveDatas();
                                }.bind(this),
                            });
                        } else {
                            MessageBox.show("Açıklama giriniz!");
                        }
                    }
                },

                onCloseNote: function () {
                    this._pValueHelpDialog.close();
                    this._pValueHelpDialog.destroy();
                    this._pValueHelpDialog = undefined;
                },

                getRaporList: function () {

                    var filters = [];

                    // var filter = new Filter("IAvansid", FilterOperator.EQ, avansId);
                    // filters.push(filter);


                    var filter = new Filter("IOnay", FilterOperator.EQ, "X");
                    filters.push(filter);

                    this.oDataModel.read("/ListelemeSet", {
                        urlParameters: {
                            $expand:
                                "ListelemeSeySet,ListelemeMasrafKalemSet,ListelemeMasrafSet,ListelemeSeyKalemSet,ListelemeAvansSet",
                        },
                        filters: filters,
                        success: function (data) {
                            var sorted = data.results[0].ListelemeAvansSet.results.sort(function (a, b) {
                                var x = a.Avansid.toLowerCase();
                                var y = b.Avansid.toLowerCase();
                                if (x < y) { return -1; }
                                if (x > y) { return 1; }
                                return 0;
                            });
                            this.getView().getModel("main").setProperty("/advanceReportList", sorted);
                            this.getView().getModel("main").setProperty("/ApproveListAvansItems", data.results[0].ListelemeSeySet.results);
                        }.bind(this),
                    });
                },

                getDetails: function (oEvent) {
                    var index = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
                    var rowDatas = this.getModel("main").getProperty("/approveList/" + index);
                    var seyahatNo = rowDatas.Seyid;
                    var avansId = rowDatas.Avansid;
                    var masrafId = rowDatas.Masrafid;
                    var psndetay = rowDatas.Psndetay;
                    var filters = [];
                    var isScreen = false;

                    if (masrafId !== "" && masrafId !== undefined) {
                        filter = new Filter("IMasrafid", FilterOperator.EQ, masrafId);
                        filters.push(filter);

                        if (seyahatNo !== "" && seyahatNo !== undefined) {
                            var filter = new Filter("ISeyid", FilterOperator.EQ, seyahatNo);
                            filters.push(filter);

                            filter = new Filter("IScreen", FilterOperator.EQ, "S");
                            filters.push(filter);

                            isScreen = true;
                        } else if (avansId !== "" && avansId !== undefined) {
                            filter = new Filter("IAvansid", FilterOperator.EQ, avansId);
                            filters.push(filter);

                            filter = new Filter("IScreen", FilterOperator.EQ, "A");
                            filters.push(filter);

                            isScreen = true;
                        }

                        if (!isScreen) {
                            if (psndetay === "X") {
                                filter = new Filter("IScreen", FilterOperator.EQ, "P");
                                filters.push(filter);
                            } else {
                                filter = new Filter("IScreen", FilterOperator.EQ, "M");
                                filters.push(filter);
                            }
                        }
                    } else if (seyahatNo !== "" && seyahatNo !== undefined) {
                        var filter = new Filter("ISeyid", FilterOperator.EQ, seyahatNo);
                        filters.push(filter);
                        filter = new Filter("IScreen", FilterOperator.EQ, "S");
                        filters.push(filter);
                    } else if (avansId !== "" && avansId !== undefined) {
                        filter = new Filter("IAvansid", FilterOperator.EQ, avansId);
                        filters.push(filter);
                        filter = new Filter("IScreen", FilterOperator.EQ, "A");
                        filters.push(filter);
                    }

                    filter = new Filter("IOnay", FilterOperator.EQ, "X");
                    filters.push(filter);

                    this.oDataModel.read("/ListelemeSet", {
                        urlParameters: {
                            $expand:
                                "ListelemeAvansSet,ListelemeSeyKalemSet,ListelemeSeySet,ListelemeMasrafSet,ListelemeMasrafKalemSet",
                        },
                        filters: filters,
                        success: function (odata) {
                            this.getModel("main").setProperty(
                                "/SeyAvansBilgiAvansListSet",
                                odata.results[0].ListelemeAvansSet.results[0]
                            );
                            this.getModel("main").setProperty(
                                "/SeyAvansBilgiSeyKalemListSet",
                                odata.results[0].ListelemeSeyKalemSet.results
                            );
                            this.getModel("main").setProperty(
                                "/SeyAvansBilgiSeyListSet",
                                odata.results[0].ListelemeSeySet.results[0]
                            );
                            this.getModel("main").setProperty(
                                "/SeyAvansBilgiMasrafListSet",
                                odata.results[0].ListelemeMasrafSet.results[0]
                            );
                            this.getModel("main").setProperty(
                                "/SeyAvansBilgiMasrafKalemSet",
                                odata.results[0].ListelemeMasrafKalemSet.results
                            );

                            if (odata.results[0].ListelemeAvansSet.results.length > 0)
                                this.getModel("main").setProperty("/isAvansList", "X");
                            else this.getModel("main").setProperty("/isAvansList", "");

                            if (
                                odata.results[0].ListelemeSeyKalemSet.results.length > 0
                            )
                                this.getModel("main").setProperty("/isSeyKalemList", "X");
                            else this.getModel("main").setProperty("/isSeyKalemList", "");

                            if (odata.results[0].ListelemeSeySet.results.length > 0)
                                this.getModel("main").setProperty("/isSeyList", "X");
                            else this.getModel("main").setProperty("/isSeyList", "");

                            if (
                                odata.results[0].ListelemeMasrafSet.results.length > 0
                            )
                                this.getModel("main").setProperty("/isMasrafList", "X");
                            else this.getModel("main").setProperty("/isMasrafList", "");

                            if (
                                odata.results[0].ListelemeMasrafKalemSet.results.length > 0
                            )
                                this.getModel("main").setProperty("/isMasrafKalemList", "X");
                            else this.getModel("main").setProperty("/isMasrafKalemList", "");
                        }.bind(this),
                        error: function (oError) { 
                            debugger;
                         }.bind(this)
                    });

                    this.showDetails();
                },

                showDetails: function () {
                    this.oModel = this.getOwnerComponent().getModel();
                    this._oDialog = new ApproveListDialog(this.getView());
                    if (!this._oDialog) {
                        Fragment.load({
                            name: "com.golive.goexpenseonay.view.dialog.fragment.ApproveListDialog",
                            controller:
                                "com.golive.goexpenseonay.controller.ApproveListDialog",
                        }).then(
                            function (_oDialog) {
                                this._oDialog = _oDialog;
                                this._oDialog.setModel(this.oModel);
                                this.getView().addDependent(this._oDialog);
                                this._oDialog.open();
                            }.bind(this)
                        );
                    } else {
                        this._oDialog.open();
                    }
                },
            }
        );
    }
);

