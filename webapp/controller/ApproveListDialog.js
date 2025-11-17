sap.ui.define([
	"sap/ui/base/ManagedObject",
	"sap/ui/core/Fragment",
	"sap/ui/core/BusyIndicator",
	"sap/m/MessageBox",
    "com/watmobilite/goexpenseonay/model/formatter",
	"sap/ui/model/FilterOperator"
], function(
	ManagedObject,
	Fragment,
	BusyIndicator,
	MessageBox,
	formatter,
	FilterOperator
) {
	"use strict";
	return ManagedObject.extend("com.golive.goexpenseonay.controller.ApproveListDialog", {
		formatter: formatter,
		constructor: function(oView) {
			this._oView = oView;
		},
		
		exit: function() {
			delete this._oView;
		},

		_getReturnPromise: function() {
			return new Promise(function(resolve, reject) {
				this._fnResolve = resolve;
				this._fnReject = reject;
			}.bind(this));
		},

		open: function() {
			var oView = this._oView;

			// create dialog lazily
			if (!this.pDialog) {

				// load asynchronous XML fragment
				this.pDialog = Fragment.load({
					id: oView.getId(),
					name: "com.golive.goexpenseonay.view.dialog.ApproveListDialog",
					controller: this
				}).then(function(oDialog) {
					// connect dialog to the root view of this component (models, lifecycle)
					oView.addDependent(oDialog);
					return oDialog;
				});
			}
			this.pDialog.then(function(oDialog) {
				oDialog.open();
			});

			return this._getReturnPromise();
		},

		onKapat: function() {
			this.exit();
			this.pDialog.then(function(oDialog) {
				oDialog.close();
			});
		},

		getSelectedMasrafDokuman: function () {
			var belgeNo = this._oView.getModel("main").getProperty("/SeyAvansBilgiMasrafListSet/Masrafid");
			//var belgeNo = rowDatas.Masrafid;
			//var satirNo = rowDatas.SatirNo;

			BusyIndicator.show(0);
			var a = document.createElement('a');
			a.href = "/sap/opu/odata/sap/ZFI_GO_EXPENSE_SRV/MasrafKalemDokumanSet(IMasrafid='" + belgeNo + "',IDokumanid='" + "')/$value";
			a.target = "_blank";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			BusyIndicator.hide();
		},

		onOpenFiles: function () {
			var belgeNo = this._oView.getModel("main").getProperty("/SeyAvansBilgiMasrafListSet/Masrafid");

			var aFilters = [new sap.ui.model.Filter("IMasrafid", FilterOperator.EQ, belgeNo),
			new sap.ui.model.Filter("IFilename", FilterOperator.EQ, "X")
			];

			this._oView.getModel("oDataModel").read("/MasrafDokumanFilenameSet", {
				urlParameters: {
					"$expand": "MasrafDokumanFilenameExpSet"
				},
				filters: aFilters,
				success: function (odata) {
					if (odata.results[0].EMessageType === "E") {
						MessageBox.show(odata.results[0].EMessageText);
					} else {
						this._oView.getModel("main").setProperty("/belgeList", odata.results[0].MasrafDokumanFilenameExpSet.results);

						this.openBelgelerFragment();
					}
				}.bind(this),
				error: function (oError) {

					MessageBox.error('Belgeleri çekerken hata oluştu');

				}
			});

		},

		openBelgelerFragment: function () {
			this.oModel = this._oView.getModel();
			if (!this._oBelgeler) {
				Fragment.load({
					id: this._oView.getId(),
					name: "com.golive.goexpenseonay.view.dialog.BelgelerDialog",
					controller: this
				}).then(
					function (_oBelgeler) {
						this._oBelgeler = _oBelgeler;
						this._oBelgeler.setModel(this._oView.getModel());
						this._oView.addDependent(this._oBelgeler);
						this._oBelgeler.open();
					}.bind(this)
				);
			} else {
				this._oBelgeler.open();
			}
		},

		onDownloadFile: function (oEvent) {
			var belgeNo = this._oView.getModel("main").getProperty("/SeyAvansBilgiMasrafListSet/Masrafid");

			var index = oEvent.getSource().getParent().getParent().indexOfItem(oEvent.getSource().getParent());
			var rowData = this._oView.getModel("main").getProperty("/belgeList/" + index);
			var dokumanId = rowData.Dokumanid;

			BusyIndicator.show(0);
			var a = document.createElement('a');
			a.href = "/sap/opu/odata/sap/ZFI_GO_EXPENSE_SRV/MasrafKalemDokumanSet(IMasrafid='" + belgeNo + "',ISeyid='" + '' + "',IDokumanid='" + dokumanId + "')/$value";
			a.target = "_blank";
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);

			BusyIndicator.hide();
		},

		onCloseBelgeDialog: function (oEvent) {
			oEvent.getSource().getParent().close();
		}
	});
});