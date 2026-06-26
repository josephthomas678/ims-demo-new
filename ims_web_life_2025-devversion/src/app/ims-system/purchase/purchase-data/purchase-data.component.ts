import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Store } from "@ngrx/store";
import { ModalComponent } from "angular-custom-modal";
import { FlatpickrOptions } from "ng2-flatpickr";
import { AppService } from "src/app/service/app.service";
import { PostAuthService } from "src/app/service/post-auth.service";

@Component({
  selector: "app-purchase-data",
  templateUrl: "./purchase-data.component.html",
  styleUrls: ["./purchase-data.component.css"],
})
export class PurchaseDataComponent implements OnInit {
  @ViewChild('costsheetDetailsModal') costsheetDetailsModal !: ModalComponent;
  @ViewChild('csEachDetailsModal') csEachDetailsModal !: ModalComponent;
  store: any;
  defaultDate: any;
  POSummaryList: any[] = [];
  supplierList: any = [];
  POSummaryCalendarform!: FormGroup;
  POSummaryCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  companyId: string = "0";
  selectedCompanyId: string = "0";
  selectedBranchId: string = "0";
  purchaseTotalNetamt = 0;
  purchaseTotalamt = 0;
  purchaseTotalReturn = 0;
  salesTotalDiscount = 0;
  salesTotalNet = 0;
  salesTotalGp = 0;
  salesGpPercent = 0;
  companyList: any;
  branchList: any;
  vat: any;
  isLoading = true;
  uniqueVisitor: any;
  pieChart: any;
  salesmanList: any[] = [];
  salesTypes: any[] = [];
  isUserView: boolean = false;
  selectedCustomerSummary: any[] = [];
  isDetailModalOpen: boolean = false;
  detailsLoading: boolean = false;
  invoiceDetails: any;
  salesItems: any[] = [];
  detailsLoad: boolean = true;
  supplierName: any;
  filteredDetailsList: any = [];
  search = '';
  expenseList: any[] = [];
  costsheetItems: any[] = [];
  costSheetDetails: any = {}
  vendorView: boolean = true;
  modalTotalAmt: number = 0;
  modalTotalVAT: number = 0;
  modalTotalDiscount: number = 0;
  modalTotalNet: number = 0;
  modalTotalGp: number = 0;
  modalGpPercent: number = 0;
  modalPage: number = 1; // current page
  modalSize: number = 10; // rows per page
  modalTotalElements: number = 0; // total items from backend

  currentCustomerId?: number;
  currentCustomerName?: string;
  currentSalesmanId?: number;

  filteredPOSummaryListParams = {
    companyId: "",
    branchId: "",
    transactionType: 2,
    supplierName: "",
    supplierId: "",
    purchasesummaryStartDate: "",
    purchasesummaryEndDate: "",
    salesManId: "",
    purchaseType: 1,
    page: 1,
    size: 10,
  };

  detailtotalParams = {
    'TotalAmount': (0).toFixed(2),
    'NetAmount': (0).toFixed(2),
    'TotalVat': (0).toFixed(2),
    'TotalCash': Number(0).toFixed(2),
    'TotalExpenses': (0).toFixed(2),
  }

  detailitmestotalParams = {
    'TotalAmount': (0).toFixed(2),
    'NetAmount': (0).toFixed(2),
    'TotalVat': (0).toFixed(2),
    'TotalCash': Number(0).toFixed(2),
    'TotalExpenses': (0).toFixed(2),
    'TotalDiscount': (0).toFixed(2),
  }

cols: any[] = [
  { field: "supplierName", title: "Vendor" },
  { field: "purchaseorderTransactionType", title: "Transaction Type", headerClass: "right-data",class: "right-data" },
  { field: "totalAmount", title: "Total Amt", headerClass: "right-data", class: "right-data" },
  { field: "totalDiscount", title: "Total Discount", headerClass: "right-data", class: "right-data" },
  { field: "netAmount", title: "NET Amt", headerClass: "right-data", class: "right-data" },
  { field: "totalVat", title: "VAT", headerClass: "right-data", class: "right-data" },
  { field: "netTotalAmount", title: "NET-VAT", headerClass: "right-data", class: "right-data" },
  { field: "action", title: "Action", sort: false, headerClass: "justify-center", class: "justify-center" }
];

  DetailsListcols = [
    { field: 'costsheetNumber', title: 'CS NO.' },
    { field: 'costsheetSupplierInvoiceNumber', title: 'Invoice NO.' },
    { field: 'costsheetSupplierInvoiceDate', title: 'Date' },
    { field: 'purchaseorderNumber', title: 'PO NO.' },
    { field: 'costsheetStatus', title: 'Status' },
    { field: 'purchaseorderTransactionType', title: 'Credit Type' },
    { field: 'costsheetTotal', title: 'Total', headerClass: 'justify-end' },
    { field: 'costsheetVAT', title: 'VAT', headerClass: 'justify-end' },
    { field: 'costsheetDiscount', title: 'Discount', headerClass: 'justify-end' },
    { field: 'costsheetExpenses', title: 'Expense', headerClass: 'justify-end' },
    { field: 'costsheetAction', title: 'Action', template: 'costsheetAction', headerClass: 'justify-start' },
  ];


  constructor(
    public fb: FormBuilder,
    public storeData: Store<any>,
    private service: PostAuthService,
    private appService: AppService
  ) {
    this.initStore();
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(
      today
    )}`;
    this.POSummaryCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.POSummaryCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: "Y-m-d",
      mode: "range",
      position: "auto left",
      maxDate: new Date(),
    };
    this.DateFilter(this.defaultDate, true);
    const userRole = JSON.parse(
      atob(atob(localStorage.getItem("userRole") || ""))
    );
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(
        atob(atob(localStorage.getItem("selectedCompanyId") || "{}"))
      );
      this.selectedBranchId = atob(
        atob(atob(localStorage.getItem("selectedBranchId") || ""))
      );
      this.filteredPOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(
        atob(atob(localStorage.getItem("userCompanies") || ""))
      );
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName,
        };
      });
      this.selectedCompanyId = atob(
        atob(atob(localStorage.getItem("selectedCompanyId") || "{}"))
      );
      this.filteredPOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredPOSummaryListParams.branchId = "0";
      this.onCompanyChange(this.selectedCompanyId);
      // this.getCustomerListByCompanyId();
    } else {
      // this.getCustomerListByCompanyId();
    }
  }

  ngOnInit(): void {
    
  }

  async initStore() {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        const hasChangeTheme = this.store?.theme !== d?.theme;
        const hasChangeLayout = this.store?.layout !== d?.layout;
        const hasChangeMenu = this.store?.menu !== d?.menu;
        const hasChangeSidebar = this.store?.sidebar !== d?.sidebar;
        this.store = d;
        if (
          hasChangeTheme ||
          hasChangeLayout ||
          hasChangeMenu ||
          hasChangeSidebar
        ) {
          if (this.isLoading || hasChangeTheme) {
            this.initCharts();
          }
        }
      });
  }
  initCharts() {
    const isDark =
      this.store.theme === "dark" || this.store.isDarkMode ? true : false;
    const isRtl = this.store.rtlClass === "rtl" ? true : false;
    // pieChart
    this.pieChart = {
      series: [],
      chart: {
        height: 300,
        type: "pie",
        toolbar: {
          show: false,
        },
      },
      labels: [],
      colors: [
        "#4361ee",
        "#805dca",
        "#00ab55",
        "#e7515a",
        "#e2a03f",
        "#3b3f5c",
        "#f1f2f3",
        "#fb7d44",
      ], // Add more if needed
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
          },
        },
      ],
      stroke: {
        show: false,
      },
      legend: {
        show: false,
      },
    };
    // unique visitors
    this.uniqueVisitor = {
      chart: {
        height: 360,
        type: "bar",
        fontFamily: "Nunito, sans-serif",
        toolbar: {
          show: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        width: 2,
        colors: ["transparent"],
      },
      colors: ["#5c1ac3", "#ffbb44"],
      dropShadow: {
        enabled: true,
        blur: 3,
        color: "#515365",
        opacity: 0.4,
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "55%",
          borderRadius: 10,
          borderRadiusApplication: "end",
        },
      },
      legend: {
        position: "bottom",
        horizontalAlign: "center",
        fontSize: "14px",
        itemMargin: {
          horizontal: 8,
          vertical: 8,
        },
      },
      grid: {
        borderColor: isDark ? "#191e3a" : "#e0e6ed",
        padding: {
          left: 20,
          right: 20,
        },
      },
      xaxis: {
        categories: [],
        axisBorder: {
          show: true,
          color: isDark ? "#3b3f5c" : "#e0e6ed",
        },
        labels: {
          rotate: -45,
          style: {
            fontSize: "12px",
          },
        },
      },
      yaxis: {
        tickAmount: 6,
        opposite: isRtl ? true : false,
        labels: {
          offsetX: isRtl ? -10 : 0,
        },
        title: {
          text: "Amount",
        },
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: isDark ? "dark" : "light",
          type: "vertical",
          shadeIntensity: 0.3,
          inverseColors: false,
          opacityFrom: 1,
          opacityTo: 0.8,
          stops: [0, 100],
        },
      },
      tooltip: {
        marker: {
          show: true,
        },
        y: {
          formatter: (val: any) => {
            return "AED " + val.toFixed(2);
          },
        },
      },
      series: [
        {
          name: "Total Sales",
          data: [],
        },
        {
          name: "Gross Profit",
          data: [],
        },
      ],
    };
  }
  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value
      .split("to")
      .map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredPOSummaryListParams["purchasesummaryStartDate"] = startDate;
      this.filteredPOSummaryListParams["purchasesummaryEndDate"] = endDate;
    } else if (startDate) {
      this.filteredPOSummaryListParams["purchasesummaryStartDate"] = startDate;
      this.filteredPOSummaryListParams["purchasesummaryEndDate"] = startDate;
    }
  }
  onCompanyChange(companyID: any) {
    this.filteredPOSummaryListParams.branchId = "";
    this.branchList = [];
    this.getDatasForPurchase(companyID);
    this.service
      .getBranchListByCompany({ companyId: companyID })
      .subscribe((rData) => {
        if (rData.status == "Success" && rData.data?.length > 0) {
          this.branchList = [
            { branchId: 0, branchName: "All Branches" },
            ...rData.data,
          ];
          if (this.userRoleLevel === 5) {
            this.selectedBranchId = atob(
              atob(atob(localStorage.getItem("selectedBranchId") || ""))
            );
            this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
            // this.getCompanySalesSummaryReportBySaleMan();
            this.getAllpurchasesummaryListByVendor();
          } else {
            this.selectedBranchId = this.branchList[0].branchId;
            this.filteredPOSummaryListParams.branchId = this.selectedBranchId;
            // this.getCompanySalesSummaryReportBySaleMan();
             this.getAllpurchasesummaryListByVendor();
          }
          // this.getCustomerListByCompanyId(companyID);
        } else {
          this.appService.createToast(
            "No Branch is created for the selected company",
            "warning"
          );
          this.filteredPOSummaryListParams.branchId = "";
          this.branchList = [];
        }
      });
  }
  getDatasForPurchase(companyID:any) {
    this.service
      .getDatasForPurchase({ company_id: companyID })
      .subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.salesTypes = rData.data.salesTypes;
          this.salesmanList = rData.data.userList;
          this.supplierList= rData.data.splrDetails;
        }
      });
  }

  onViewToggle(event: any) {
    this.isUserView = event.target.checked;
    console.log("----this.isUserView-------",this.isUserView)
    if (this.isUserView) {
      this.cols[0].title = "Salesman";
       this.getAllpurchasesummaryListByUser();
    } else {
      this.cols[0].title = "Vendor";
     
       this.getAllpurchasesummaryListByVendor();
    }
  }

  onVendorChange($event: any) {
    console.log("-----------$event-----------",$event);
    // this.filteredPOSummaryListParams.supplierId = $event;
    if($event){
    this.filteredPOSummaryListParams.supplierName = this.supplierList.filter((each:any)=>each.supplierId == $event)[0].supplierCompanyName;
    }else{
      this.filteredPOSummaryListParams.supplierName = "";
    }
  }
  
  searchPOSummaryList(search = false) {
    if (search) {
      this.vendorView = true;
      if (this.isUserView) {
        this.getAllpurchasesummaryListByUser();
      } else {
        this.getAllpurchasesummaryListByVendor();
      }
    }
  }


  getAllpurchasesummaryListByVendor() {
    this.isLoading = true;
    console.log("-------this.filteredPOSummaryListParams----------",this.filteredPOSummaryListParams);
    
    let tempsupId = this.filteredPOSummaryListParams.supplierId;
    this.filteredPOSummaryListParams.supplierId = "";
    this.service
      .getCompanyPurchaseSummaryReportBySupplier(this.filteredPOSummaryListParams)
      .subscribe((rData: any) => {
        if (rData.status === "Success") {
          console.log("-----",rData.data);
          this.filteredPOSummaryListParams.supplierId = tempsupId;
          this.purchaseTotalamt = 0;
          this.purchaseTotalReturn = 0;
          this.salesTotalDiscount = 0;
          this.salesTotalNet = 0;
          this.salesTotalGp = 0;
          this.salesGpPercent = 0;
          let pieChartLabels: any[] = [];
          let pieChartSeries: any[] = [];
          let pieChartGP: any[] = [];
          this.POSummaryList = rData.data.map((item: any) => {
            this.purchaseTotalamt += item.totalPurchase || 0;
            this.purchaseTotalReturn += item.totalReturn || 0;
            this.purchaseTotalNetamt= this.purchaseTotalamt-this.purchaseTotalReturn;
            this.salesTotalGp += item.totalGP || 0;
            pieChartLabels.push(this.toCamelCase(item.supplierName));
            pieChartSeries.push(item.netAmount || 0);
            pieChartGP.push((item.totalReturn || 0).toFixed(2));
            return {
              ...item,
              netTotal: (item.netAmount || 0),
              totalDiscount:(item.totalDiscount || 0),
              
            };
          });
          this.pieChart = {
            ...this.pieChart,
            labels: pieChartLabels,
            series: pieChartSeries,
          };
          this.uniqueVisitor = {
            ...this.uniqueVisitor,
            xaxis: {
              categories: pieChartLabels.slice(0, 10),
              axisBorder: { show: true },
            },
            series: [
              { name: "Total Purchase", data: pieChartSeries.slice(0, 10) },
              { name: "Total Return", data: pieChartGP.slice(0, 10) },
            ],
          };
          this.isLoading = false;
        } else {
          this.filteredPOSummaryListParams.supplierId = tempsupId;
          this.isLoading = false;
        }
      });
  }
  getAllpurchasesummaryListByUser() {
    // this.isLoading = true;
    this.service
      .getCompanyPurchaseSummaryReportByUser(this.filteredPOSummaryListParams)
      .subscribe((rData: any) => {
        if (rData.status === "Success") {
          console.log("-----",rData.data);
          
          // this.salesTotalamt = 0;
          // this.salesTotalVAT = 0;
          this.salesTotalDiscount = 0;
          this.salesTotalNet = 0;
          this.salesTotalGp = 0;
          this.salesGpPercent = 0;
          let pieChartLabels: any[] = [];
          let pieChartSeries: any[] = [];
          let pieChartGP: any[] = [];
          this.POSummaryList = rData.data.map((item: any) => {
            // this.salesTotalamt += item.totalSales || 0;
            // this.salesTotalVAT += item.totalVAT || 0;
            // this.salesTotalGp += item.totalGP || 0;
           // pieChartLabels.push(this.toCamelCase(item.customerName));
            pieChartSeries.push(item.totalSales || 0);
            pieChartGP.push((item.totalGP || 0).toFixed(2));
            return {
              ...item,
              netTotal: (item.totalAmount || 0) + (item.totalVat || 0),
              netTotalAmount: (item.totalAmount || 0) + (item.totalVat || 0),
              totalDiscount:0,
              transactionType:0
              
            };
          });
          this.pieChart = {
            ...this.pieChart,
            labels: pieChartLabels,
            series: pieChartSeries,
          };
          this.uniqueVisitor = {
            ...this.uniqueVisitor,
            xaxis: {
              categories: pieChartLabels.slice(0, 10),
              axisBorder: { show: true },
            },
            series: [
              { name: "Total Sales", data: pieChartSeries.slice(0, 10) },
              { name: "Gross Profit", data: pieChartGP.slice(0, 10) },
            ],
          };
          this.isLoading = false;
        } else {
          this.isLoading = false;
        }
      });
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
  getRowClass = (row: any) => {
    return row.type == 1 ? 'highlight-row' : '';
  };

  navigateToCostSheetList(supplierName: any,supplierId: any) {
    this.detailsLoad = true;
    console.log("--------this.vendorView---------",this.vendorView);
    console.log("--------this.isUserView---------",this.isUserView);
    this.filteredDetailsList = [];
    this.costsheetDetailsModal.open();
    const params = {
      'companyId': this.selectedCompanyId,
      'branchId': '',
      'costsheetStatus': '',
      'posummaryStartDate': this.filteredPOSummaryListParams['purchasesummaryStartDate'],
      'posummaryEndDate': this.filteredPOSummaryListParams['purchasesummaryEndDate'],
      'transactionType': this.filteredPOSummaryListParams['transactionType'],
      'supplierName': this.isUserView==false?supplierName:'',
      'CreatedBy': this.isUserView==true?supplierId:'',
      'purchaseType': 1,
      'purchaseorderRatedPurchase': 1,

    }
    this.supplierName = supplierName;
    this.service.getCostSheetListSummaryListByFilter(params).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.filteredDetailsList = rData.data.costSheets.map((costsheet: any) => {
          let totalDiscount = costsheet.costsheetDiscount ? costsheet.costsheetDiscount : 0;
          let totalVAT = costsheet.costsheetVAT ? costsheet.costsheetVAT : 0;
          let totalAmount = costsheet.costsheetTotal ? costsheet.costsheetTotal : 0;
          const costsheetId = costsheet.costsheetId;
          let NetAmount: number = (Number(totalAmount) - Number(totalDiscount));
          NetAmount = parseFloat(NetAmount.toFixed(2));
          let Amount: number = ((NetAmount) + Number(totalVAT));
          Amount = parseFloat(Amount.toFixed(2));
          this.detailtotalParams = {
            'TotalAmount': (Number(this.detailtotalParams.TotalAmount) + Number(totalAmount)).toFixed(2),
            'NetAmount': (Number(this.detailtotalParams.NetAmount) + Number(NetAmount)).toFixed(2),
            'TotalVat': (Number(this.detailtotalParams.TotalVat) + Number(totalVAT)).toFixed(2),
            'TotalCash': (Number(this.detailtotalParams.TotalCash) + Number(Amount)).toFixed(2),
            'TotalExpenses': (Number(this.detailtotalParams.TotalExpenses) + Number(costsheet.Expenses ? costsheet.Expenses : 0)).toFixed(2),
          }
          return {
            ...costsheet,
            costsheetId: costsheetId,
            costsheetNumber: this.capitalize(costsheet.costsheetNumber),
            purchaseorderTransactionType: costsheet.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true,
            purchaseorderNumber: this.capitalize(costsheet.costsheetPurchaseOrder.purchaseorderNumber),
            costsheetStatus: costsheet.costsheetStatus,
            costsheetSupplierInvoiceNumber: this.capitalize(costsheet.costsheetSupplierInvoiceNumber),
            costsheetSupplierInvoiceDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            costsheetTotal: (totalAmount).toFixed(2),
            costsheetDiscount: (totalDiscount).toFixed(2),
            costsheetVAT: (totalVAT).toFixed(2),
            costsheetNetAmount: (NetAmount).toFixed(2),
            costsheetAmount: (Amount.toFixed(2)),
            costsheetExpenses: costsheet.Expenses ? costsheet.Expenses : 0.00,
            type:0
          };
        });
        rData.data.costSheetReturns.map((costsheetReturn: any) => {
          let NetAmount = (parseFloat(costsheetReturn?.costsheetReturnTotal) + parseFloat(costsheetReturn?.costsheetReturnVAT));
          let Temp ={
            costsheetId: costsheetReturn.costsheetReturnId,
            costsheetNumber: this.capitalize(costsheetReturn.costsheetReturnCostSheet?.costsheetInvoiceNumber),
            purchaseorderTransactionType: costsheetReturn.costsheetReturnCostSheet?.costsheetPurchaseOrder.purchaseorderTransactionType == 0 ? false : true,
            purchaseorderNumber: this.capitalize(costsheetReturn.costsheetReturnCostSheet?.costsheetPurchaseOrder.purchaseorderNumber),
            costsheetStatus: costsheetReturn.costsheetReturnStatus,
            costsheetSupplierInvoiceNumber: this.capitalize(costsheetReturn.costsheetReturnInvoiceNumber),
            costsheetSupplierInvoiceDate: this.formatDate(costsheetReturn.costsheetReturnApprovedDate),
            costsheetTotal: -((costsheetReturn?.costsheetReturnTotal).toFixed(2)),
            costsheetDiscount: 0.00,
            costsheetVAT: -(costsheetReturn?.costsheetReturnVAT).toFixed(2),
            costsheetNetAmount: -(NetAmount).toFixed(2),
            // costsheetAmount: (Amount.toFixed(2)),
            costsheetExpenses: 0.00,
            type:1
          };
          this.filteredDetailsList.push(Temp);
        });
        this.detailsLoad = false;
      }
    });
  }

   navigateToCostSheet(costSheetId: any) {
    
    this.detailsLoad = true;
    this.detailitmestotalParams = {
      'TotalAmount': '0.00',
      'TotalDiscount': '0.00',
      'NetAmount': '0.00',
      'TotalVat': '0.00',
      'TotalCash': '0.00',
      'TotalExpenses': '0.00',
    };
    this.csEachDetailsModal.open();
    this.service.getAllCostsheetDetailsById({ costsheetId: costSheetId, type: 0 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.costsheetItems = [];
        this.expenseList = [];
        this.costSheetDetails = [];
        this.costSheetDetails = rData.data
        rData.data.costsheetItems.forEach((item: any) => {
          const attributevalueContent = item.costsheetItemsId.itemAttribute ? item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueContent : '-';
          const attributevalueCode = item.costsheetItemsId.itemAttribute ? item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueCode : '-';
          this.costsheetItems.push({
            itemnumber: item.costsheetItemsId.itemasterNumber,
            itemnameView: this.capitalize(item.costsheetItemsId.itemasterNumber) + '-' + this.capitalize(item.costsheetItemsId.itemasterName),
            unitName: item.costsheetItemsId.itemasterUnitId.unitName,
            brandName: item.costsheetItemsId.itemasterBrandId.brandName,
            attributevalueContent: attributevalueContent,
            attributevalueCode: attributevalueCode,
            purchaseitembrand: item.costsheetItemsId.itemasterBrandId.brandId,
            purchaseitemValueId: item.costsheetItemsId.itemAttribute[0].itemattributeValueId.attributevalueId,
            costsheetItemQuantity: item.costsheetItemQuantity,
            costsheetItemUnitcost: (item.costsheetItemUnitcost).toFixed(2),
            costsheetItemVAT: (item.costsheetItemVAT).toFixed(2),
            costsheetItemLandedCost: item.costsheetItemLandedCost,
            amount: ((item.costsheetItemUnitcost * item.costsheetItemQuantity) + parseFloat(item.costsheetItemVAT)).toFixed(2),
          });
        });
        let totalExpense = 0;
        rData.data.costsheetExpenses.forEach((expense: any) => {
          this.expenseList.push({
            csexpenseId: expense.csexpenseId,
            expenseTypeName: expense.csexpenseType.expenseTypeName,
            csexpenseCost: expense.csexpenseCost,
            csexpenseType: expense.csexpenseType,
            csexpenseCreatedBy: expense.csexpenseCreatedBy,
            csexpenseCreatedOn: expense.csexpenseCreatedOn,
          });
          totalExpense = Number(totalExpense) + Number(expense.csexpenseCost)
        });
        let totalDiscount = rData.data.costsheetDiscount ? rData.data.costsheetDiscount : 0;
        let totalVAT = rData.data.costsheetVAT ? rData.data.costsheetVAT : 0;
        let totalAmount = rData.data.costsheetTotal ? rData.data.costsheetTotal : 0;
        let NetAmount: number = Number(totalVAT) + (Number(totalAmount) - Number(totalDiscount));
        NetAmount = parseFloat(NetAmount.toFixed(2));
        let Amount: number = ((NetAmount) + Number(totalVAT));
        Amount = parseFloat(Amount.toFixed(2));
        this.detailitmestotalParams = {
          'TotalAmount': Number(totalAmount).toFixed(2),
          'TotalDiscount': (Number(totalDiscount)).toFixed(2),
          'NetAmount': Number(NetAmount).toFixed(2),
          'TotalVat': Number(totalVAT).toFixed(2),
          'TotalCash': Number(Amount).toFixed(2),
          'TotalExpenses': Number(totalExpense ? totalExpense : 0).toFixed(2),
        }
        this.detailsLoad = false;
      }
    });
  }
}
