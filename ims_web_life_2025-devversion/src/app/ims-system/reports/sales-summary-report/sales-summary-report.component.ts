import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Store } from "@ngrx/store";
import { ModalComponent } from "angular-custom-modal";
import { FlatpickrOptions } from "ng2-flatpickr";
import { AppService } from "src/app/service/app.service";
import { PostAuthService } from "src/app/service/post-auth.service";

@Component({
  selector: "app-sales-summary-report",
  templateUrl: "./sales-summary-report.component.html",
  styleUrls: ["./sales-summary-report.component.css"],
})
export class SalesSummaryReportComponent implements OnInit {
  @ViewChild("salesEachDetailsModal") salesEachDetailsModal!: ModalComponent;
  @ViewChild("salesEachItemDetailsModal")
  salesEachItemDetailsModal!: ModalComponent;
  @ViewChild("salesReturnDetailsModal")
  salesReturnDetailsModal!: ModalComponent;
  store: any;
  defaultDate: any;
  SOSummaryList: any[] = [];
  customerList: any = [];
  SOSummaryCalendarform!: FormGroup;
  SOSummaryCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  companyId: string = "0";
  selectedCompanyId: string = "0";
  selectedBranchId: string = "0";
  salesTotalamt = 0;
  salesTotalVAT = 0;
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

  modalTotalAmt: number = 0;
  modalTotalVAT: number = 0;
  modalTotalDiscount: number = 0;
  modalTotalNet: number = 0;
  modalTotalGp: number = 0;
  modalGpPercent: number = 0;
  modalPage: number = 1; // current page
  modalSize: number = 10; // rows per page
  modalTotalElements: number = 0; // total items from backend

  // Keep track of current customer for modal pagination
  currentCustomerId?: number;
  currentCustomerName?: string;
  currentSalesmanId?: number;

  filteredSOSummaryListParams = {
    companyId: "",
    branchId: "",
    salesorderType: 2,
    customerName: "",
    customerId: "",
    POSummaryType: 1,
    salessummaryStartDate: "",
    salessummaryEndDate: "",
    salesManId: "",
    salesorderRatedSales: 1,
    salesType: 1,
    page: 1,
    size: 10,
  };

  cols: any[] = [
    { field: "customerName", title: "Customer" },
    {
      field: "totalSales",
      title: "Revenue",
      headerClass: "right-data",
      class: "right-data",
    },
    { field: "totalGP", title: "Total GP", headerClass: "right-data" },
    { field: "totalGPPercent", title: "GP %", headerClass: "right-data" },
    {
      field: "netTotalContri",
      title: "Net Contribution",
      headerClass: "right-data",
    },
    {
      field: "totalGPContribution",
      title: "GP Contribution",
      headerClass: "right-data",
    },
    { field: "totalVAT", title: "Total VAT", headerClass: "right-data" },
    { field: "netTotal", title: "Net Revenue", headerClass: "right-data" },
    {
      field: "action",
      title: "Action",
      sort: false,
      headerClass: "justify-center",
    },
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
    this.SOSummaryCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.SOSummaryCalendar = {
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
      this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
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
      this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
      this.filteredSOSummaryListParams.branchId = "0";
      this.onCompanyChange(this.selectedCompanyId);
      // this.getCustomerListByCompanyId();
    } else {
      // this.getCustomerListByCompanyId();
    }
  }

  ngOnInit(): void {
    this.getDatasForPurchase();
  }

  onViewToggle(event: any) {
    this.isUserView = event.target.checked;
    if (this.isUserView) {
      this.cols[0].title = "Salesman";
      this.getCompanySalesSummaryReportBySaleMan();
    } else {
      this.cols[0].title = "Customer";
      this.getAllsalesummaryListByCustomer();
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  searchSOSummaryList(search = false) {
    if (search) {
      if (this.isUserView) {
        this.getCompanySalesSummaryReportBySaleMan();
      } else {
        this.getAllsalesummaryListByCustomer();
      }
    }
  }

  getDatasForPurchase() {
    this.service
      .getDatasForPurchase({ company_id: -1 })
      .subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.salesTypes = rData.data.salesTypes;
          this.salesmanList = rData.data.userList;
        }
      });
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
      this.filteredSOSummaryListParams["salessummaryStartDate"] = startDate;
      this.filteredSOSummaryListParams["salessummaryEndDate"] = endDate;
    } else if (startDate) {
      this.filteredSOSummaryListParams["salessummaryStartDate"] = startDate;
      this.filteredSOSummaryListParams["salessummaryEndDate"] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(
            atob(atob(localStorage.getItem("selectedCompanyId") || "{}"))
          );
          this.filteredSOSummaryListParams.companyId = this.selectedCompanyId;
          this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
          this.onCompanyChange(this.selectedCompanyId);
        } else {
          this.selectedCompanyId = this.companyList[0].companyId;
          this.filteredSOSummaryListParams.companyId =
            this.companyList[0].companyId;
          this.onCompanyChange(this.selectedCompanyId);
        }
      }
    });
  }

  getCustomerListByCompanyId(company_id: any) {
    this.service
      .getCustomerListByCompanyId({ companyId: company_id })
      .subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.customerList = rData.data
            .filter((customer: any) => customer.customerStatusFlag === false)
            .map((customer: any) => {
              const customerName =
                customer.customerType === 1
                  ? this.toUpperCase(customer.customerCompanyName)
                  : this.toUpperCase(customer.customerContactName);
              return {
                ...customer,
                customerId: customer.customerId,
                customerDisplayName: `${customerName}`,
              };
            });
        }
      });
  }

  onCustomerChange($event: any) {
    this.filteredSOSummaryListParams.customerId = $event;
  }

  onCompanyChange(companyID: any) {
    this.filteredSOSummaryListParams.branchId = "";
    this.branchList = [];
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
            this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
            this.getCompanySalesSummaryReportBySaleMan();
            this.getAllsalesummaryListByCustomer();
          } else {
            this.selectedBranchId = this.branchList[0].branchId;
            this.filteredSOSummaryListParams.branchId = this.selectedBranchId;
            this.getCompanySalesSummaryReportBySaleMan();
            this.getAllsalesummaryListByCustomer();
          }
          this.getCustomerListByCompanyId(companyID);
        } else {
          this.appService.createToast(
            "No Branch is created for the selected company",
            "warning"
          );
          this.filteredSOSummaryListParams.branchId = "";
          this.branchList = [];
        }
      });
  }

  getAllsalesummaryListByCustomer() {
    this.isLoading = true;
    this.service
      .getCompanySalesSummaryReportByCustomer(this.filteredSOSummaryListParams)
      .subscribe((rData: any) => {
        if (rData.status === "Success") {
          this.salesTotalamt = 0;
          this.salesTotalVAT = 0;
          this.salesTotalDiscount = 0;
          this.salesTotalNet = 0;
          this.salesTotalGp = 0;
          this.salesGpPercent = 0;
          let pieChartLabels: any[] = [];
          let pieChartSeries: any[] = [];
          let pieChartGP: any[] = [];
          this.SOSummaryList = rData.data.map((item: any) => {
            this.salesTotalamt += item.totalSales || 0;
            this.salesTotalVAT += item.totalVAT || 0;
            this.salesTotalGp += item.totalGP || 0;
            pieChartLabels.push(this.toCamelCase(item.customerName));
            pieChartSeries.push(item.totalSales || 0);
            pieChartGP.push((item.totalGP || 0).toFixed(2));
            return {
              ...item,
              netTotal: (item.totalSales || 0) + (item.totalVAT || 0),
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

  getCompanySalesSummaryReportBySaleMan() {
    this.isLoading = true;
    this.service
      .getCompanySalesSummaryReportBySaleMan(this.filteredSOSummaryListParams)
      .subscribe((rData: any) => {
        console.log("rData=======>" + rData.data);
        if (rData.status === "Success") {
          this.salesTotalamt = 0;
          this.salesTotalVAT = 0;
          this.salesTotalDiscount = 0;
          this.salesTotalNet = 0;
          this.salesTotalGp = 0;
          this.salesGpPercent = 0;
          let pieChartLabels: any[] = [];
          let pieChartSeries: any[] = [];
          let pieChartGP: any[] = [];
          this.SOSummaryList = rData.data.map((item: any) => {
            this.salesTotalamt += item.totalSales || 0;
            this.salesTotalVAT += item.totalVAT || 0;
            this.salesTotalGp += item.totalGP || 0;
            pieChartLabels.push(this.toCamelCase(item.customerName));
            pieChartSeries.push(item.totalSales || 0);
            pieChartGP.push((item.totalGP || 0).toFixed(2));
            return {
              ...item,
              netTotal: (item.totalSales || 0) + (item.totalVAT || 0),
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

  openDetailModalWrapper(value: any) {
    if (this.isUserView) {
      // salesman view
      this.openSalesmanDetailModal(value.customerId);
    } else {
      // customer view
      this.openDetailModal(value.customerId, value.customerName);
    }
  }


  onModalPageChange(page: number) {
    this.modalPage = page;

    if (this.isUserView) {
      // Salesman view
      if (this.currentSalesmanId) {
        this.openSalesmanDetailModal(this.currentSalesmanId, this.modalPage);
      }
    } else {
      // Customer view
      if (this.currentCustomerId) {
        this.openDetailModal(
          this.currentCustomerId,
          this.currentCustomerName,
          this.modalPage
        );
      }
    }
  }

  get totalPages(): number {
    return Math.ceil(this.modalTotalElements / this.modalSize);
  }
  // Customer
  openDetailModal(customerId: number, customerName?: string, page: number = 1) {
    this.detailsLoading = true;
    this.salesEachDetailsModal.open();

    this.currentCustomerId = customerId;
    this.currentCustomerName =
      customerName || this.filteredSOSummaryListParams.customerName;
    this.modalPage = page;

    const params = {
      ...this.filteredSOSummaryListParams,
      customerId: this.currentCustomerId,
      customerName: this.currentCustomerName,
      page: this.modalPage - 1, // backend 0-indexed
      size: this.modalSize,
    };

    this.service.getAllSalesSummaryCustomer(params).subscribe((res: any) => {
      this.detailsLoading = false;

      if (res.status === "Success") {
        this.processCustomerSalesResponse(res);
      } else {
        this.selectedCustomerSummary = [];
        this.modalTotalElements = 0;
      }
    });
  }

  // Salesman
  openSalesmanDetailModal(salesmanId: number, page: number = 1) {
    this.isUserView = true; // mark as salesman view
    this.detailsLoading = true;
    this.salesEachDetailsModal.open();

    this.currentSalesmanId = salesmanId;
    this.modalPage = page;

    const params = {
      ...this.filteredSOSummaryListParams,
      salesManId: salesmanId,
      page: this.modalPage - 1,
      size: this.modalSize,
    };

    this.service.getAllSalesSummaryBySalesman(params).subscribe((res: any) => {
      this.detailsLoading = false;

      if (res.status === "Success") {
        this.processSalesmanSalesResponse(res);
      } else {
        this.selectedCustomerSummary = [];
        this.modalTotalElements = 0;
      }
    });
  }

  processCustomerSalesResponse(res: any) {
    // Reset totals
    this.modalTotalAmt = 0;
    this.modalTotalVAT = 0;
    this.modalTotalDiscount = 0;
    this.modalTotalNet = 0;
    this.modalTotalGp = 0;
    this.modalGpPercent = 0;

    let tempList: any[] = [];

    // --- Process Sales Orders ---
    if (res.data.salesOrders?.content) {
      tempList = res.data.salesOrders.content.map((salesOrder: any) => {
        this.modalTotalAmt += parseFloat(salesOrder.salesorderTotal);
        this.modalTotalVAT += parseFloat(salesOrder.salesorderVAT);
        this.modalTotalDiscount += salesOrder.salesorderDiscount
          ? parseFloat(salesOrder.salesorderDiscount)
          : 0;
        this.modalTotalNet +=
          parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) -
          (salesOrder.salesorderDiscount
            ? parseFloat(salesOrder.salesorderDiscount)
            : 0);
        this.modalTotalGp += parseFloat(salesOrder.salesMarginAmount);

        return {
          ...salesOrder,
          salesOrderId: salesOrder.salesorderId,
          customerDisplayName:
            salesOrder.salesorderCustomer.customerType == 1
              ? this.capitalize(
                  salesOrder.salesorderCustomer.customerCompanyName
                )
              : this.capitalize(
                  salesOrder.salesorderCustomer.customerContactName
                ),
          transactionType: salesOrder.salesorderType,
          invoiceDate: salesOrder.salesorderApprovedeDate,
          refInvoiceDate: "-",
          salesorderNumber: salesOrder.salesorderNumber || "-",
          salesorderInvoiceNumber: salesOrder.salesorderInvoiceNumber || "-",
          paymentsDetails: salesOrder.paymentsDetails || [],
          salesPaymentsDetails: salesOrder.salesPaymentsDetails || [],
          salesorderTotal: salesOrder.salesorderTotal.toFixed(2),
          salesorderVAT: salesOrder.salesorderDiscount
            ? (
                ((parseFloat(salesOrder.salesorderTotal) -
                  parseFloat(salesOrder.salesorderDiscount)) *
                  parseFloat(this.vat)) /
                100
              ).toFixed(2)
            : salesOrder.salesorderVAT.toFixed(2),
          salesorderDiscount: salesOrder.salesorderDiscount || "0.00",
          salesorderNETAmount: salesOrder.salesorderDiscount
            ? (
                parseFloat(salesOrder.salesorderTotal) -
                parseFloat(salesOrder.salesorderDiscount)
              ).toFixed(2)
            : salesOrder.salesorderTotal.toFixed(2),
          salesorderTotalNet: salesOrder.salesorderDiscount
            ? (
                parseFloat(salesOrder.salesorderTotal) -
                parseFloat(salesOrder.salesorderDiscount) +
                ((parseFloat(salesOrder.salesorderTotal) -
                  parseFloat(salesOrder.salesorderDiscount)) *
                  parseFloat(this.vat)) /
                  100
              ).toFixed(2)
            : (
                parseFloat(salesOrder.salesorderTotal) +
                parseFloat(salesOrder.salesorderVAT)
              ).toFixed(2),
          salesGpPercent:
            (parseFloat(salesOrder.salesMarginAmount) /
              (parseFloat(salesOrder.salesorderTotal) -
                (salesOrder.salesorderDiscount
                  ? parseFloat(salesOrder.salesorderDiscount)
                  : 0))) *
            100,
          type: false,
          createdBy: salesOrder.salescreatedBy.userName,
        };
      });

      //this.modalTotalElements = res.data.salesOrders.totalElements + (res.data.salesReturns?.totalElements || 0);
      this.modalTotalElements = res.data.salesOrders.totalElements;
    }

    // --- Process Sales Returns ---
    if (res.data.salesReturns?.content) {
      res.data.salesReturns.content.forEach((retsales: any) => {
        const temp = {
          salesOrderId: retsales.salesReturnSalesOrder.salesOrderId,
          salesReturnId: retsales.salesReturnId,
          customer: retsales.salesReturnSalesOrder.salesorderCustomer,
          createdBy: retsales.salesReturnSalesOrder.salescreatedBy,
          salesReturnNumber: retsales.salesReturnNumber || "-",
          salesorderNumber:
            retsales.salesReturnSalesOrder.salesorderNumber || "-",
          salesReturnInvoiceNumber: retsales.salesReturnInvoiceNumber || "-",
          paymentsDetails: retsales.salesReturnSalesOrder.paymentsDetails || [],
          salesPaymentsDetails:
            retsales.salesReturnSalesOrder.salesPaymentsDetails || [],
          customerDisplayName:
            retsales.salesReturnSalesOrder.salesorderCustomer.customerType == 1
              ? this.capitalize(
                  retsales.salesReturnSalesOrder.salesorderCustomer
                    .customerCompanyName
                )
              : this.capitalize(
                  retsales.salesReturnSalesOrder.salesorderCustomer
                    .customerContactName
                ),
          transactionType: retsales.salesReturnSalesOrder.salesorderType,
          invoiceDate: retsales.salesReturnApprovedDate,
          refInvoiceDate: this.formatDate(
            retsales.salesReturnSalesOrder.salesorderApprovedeDate
          ),
          salesorderTotal: (-retsales.salesReturnTotal).toFixed(2),
          salesorderVAT: (-retsales.salesReturnVAT).toFixed(2),
          salesorderDiscount:
            retsales.salesReturnSalesOrder.salesorderDiscount || "0.00",
          salesorderNETAmount: (-retsales.salesReturnTotal).toFixed(2),
          salesorderTotalNet: -(
            parseFloat(retsales.salesReturnTotal) +
            parseFloat(retsales.salesReturnVAT)
          ).toFixed(2),
          salesMarginAmount: -parseFloat(retsales.salesMarginAmount).toFixed(2),
          salesGpPercent:
            -(
              parseFloat(retsales.salesMarginAmount) /
              parseFloat(retsales.salesReturnTotal)
            ) * 100,
          createdOn: retsales.salesReturnCreatedOn,
          salesReturnTotal: retsales.salesReturnTotal,
          salesReturnVAT: retsales.salesReturnVAT,
          approvedDate: retsales.salesReturnApprovedDate,
          type: true,
          createdByReturn: retsales.salescreatedBy.userName,
        };

        this.modalTotalAmt -= parseFloat(retsales.salesReturnTotal);
        this.modalTotalVAT -= parseFloat(retsales.salesReturnVAT);
        this.modalTotalNet -= parseFloat(retsales.salesReturnTotal);
        this.modalTotalGp -= parseFloat(retsales.salesMarginAmount);

        tempList.push(temp);
      });
    }

    this.selectedCustomerSummary = tempList;
  }

  processSalesmanSalesResponse(res: any) {
    // Reset totals
    this.modalTotalAmt = 0;
    this.modalTotalVAT = 0;
    this.modalTotalDiscount = 0;
    this.modalTotalNet = 0;
    this.modalTotalGp = 0;
    this.modalGpPercent = 0;

    let tempList: any[] = [];

    // --- Process Sales Orders ---
    if (res.data.salesOrders?.content) {
      tempList = res.data.salesOrders.content.map((salesOrder: any) => {
        this.modalTotalAmt += parseFloat(salesOrder.salesorderTotal);
        this.modalTotalVAT += parseFloat(salesOrder.salesorderVAT);
        this.modalTotalDiscount += salesOrder.salesorderDiscount
          ? parseFloat(salesOrder.salesorderDiscount)
          : 0;
        this.modalTotalNet +=
          parseFloat(salesOrder.salesorderTotal + salesOrder.salesorderVAT) -
          (salesOrder.salesorderDiscount
            ? parseFloat(salesOrder.salesorderDiscount)
            : 0);
        this.modalTotalGp += parseFloat(salesOrder.salesMarginAmount);

        return {
          ...salesOrder,
          salesOrderId: salesOrder.salesorderId,
          salesManId: salesOrder.salesManId,
          customerDisplayName:
            salesOrder.salesorderCustomer?.customerCompanyName ||
            salesOrder.salesorderCustomer?.customerContactName ||
            "-",
          transactionType: salesOrder.salesorderType,
          invoiceDate: salesOrder.salesorderApprovedeDate,
          refInvoiceDate: "-",
          salesorderNumber: salesOrder.salesorderNumber || "-",
          salesorderInvoiceNumber: salesOrder.salesorderInvoiceNumber || "-",
          paymentsDetails: salesOrder.paymentsDetails || [],
          salesPaymentsDetails: salesOrder.salesPaymentsDetails || [],
          salesorderTotal: salesOrder.salesorderTotal.toFixed(2),
          salesorderVAT: salesOrder.salesorderDiscount
            ? (
                ((parseFloat(salesOrder.salesorderTotal) -
                  parseFloat(salesOrder.salesorderDiscount)) *
                  parseFloat(this.vat)) /
                100
              ).toFixed(2)
            : salesOrder.salesorderVAT.toFixed(2),
          salesorderDiscount: salesOrder.salesorderDiscount || "0.00",
          salesorderNETAmount: salesOrder.salesorderDiscount
            ? (
                parseFloat(salesOrder.salesorderTotal) -
                parseFloat(salesOrder.salesorderDiscount)
              ).toFixed(2)
            : salesOrder.salesorderTotal.toFixed(2),
          salesorderTotalNet: salesOrder.salesorderDiscount
            ? (
                parseFloat(salesOrder.salesorderTotal) -
                parseFloat(salesOrder.salesorderDiscount) +
                ((parseFloat(salesOrder.salesorderTotal) -
                  parseFloat(salesOrder.salesorderDiscount)) *
                  parseFloat(this.vat)) /
                  100
              ).toFixed(2)
            : (
                parseFloat(salesOrder.salesorderTotal) +
                parseFloat(salesOrder.salesorderVAT)
              ).toFixed(2),
          salesGpPercent:
            (parseFloat(salesOrder.salesMarginAmount) /
              (parseFloat(salesOrder.salesorderTotal) -
                (salesOrder.salesorderDiscount
                  ? parseFloat(salesOrder.salesorderDiscount)
                  : 0))) *
            100,
          type: false,
          createdBy: salesOrder.salescreatedBy.userName,
        };
      });

      //this.modalTotalElements = res.data.salesOrders.totalElements + (res.data.salesReturns?.totalElements || 0);
      this.modalTotalElements = res.data.salesOrders.totalElements;
    }

    // --- Process Sales Returns ---
    if (res.data.salesReturns?.content) {
      res.data.salesReturns.content.forEach((retsales: any) => {
        const temp = {
          salesOrderId: retsales.salesReturnSalesOrder.salesOrderId,
          salesReturnId: retsales.salesReturnId,
          salesManId: retsales.salesReturnSalesOrder.salesManId,
          salesReturnNumber: retsales.salesReturnNumber || "-",
          salesorderNumber:
            retsales.salesReturnSalesOrder.salesorderNumber || "-",
          salesReturnInvoiceNumber: retsales.salesReturnInvoiceNumber || "-",
          paymentsDetails: retsales.salesReturnSalesOrder.paymentsDetails || [],
          salesPaymentsDetails:
            retsales.salesReturnSalesOrder.salesPaymentsDetails || [],
          transactionType: retsales.salesReturnSalesOrder.salesorderType,
          invoiceDate: retsales.salesReturnApprovedDate,
          refInvoiceDate: this.formatDate(
            retsales.salesReturnSalesOrder.salesorderApprovedeDate
          ),
          salesorderTotal: (-retsales.salesReturnTotal).toFixed(2),
          salesorderVAT: (-retsales.salesReturnVAT).toFixed(2),
          salesorderDiscount:
            retsales.salesReturnSalesOrder.salesorderDiscount || "0.00",
          salesorderNETAmount: (-retsales.salesReturnTotal).toFixed(2),
          salesorderTotalNet: -(
            parseFloat(retsales.salesReturnTotal) +
            parseFloat(retsales.salesReturnVAT)
          ).toFixed(2),
          salesMarginAmount: (-parseFloat(retsales.salesMarginAmount)).toFixed(
            2
          ),
          salesGpPercent:
            -(
              parseFloat(retsales.salesMarginAmount) /
              parseFloat(retsales.salesReturnTotal)
            ) * 100,
          createdOn: retsales.salesReturnCreatedOn,
          salesReturnTotal: retsales.salesReturnTotal,
          salesReturnVAT: retsales.salesReturnVAT,
          approvedDate: retsales.salesReturnApprovedDate,
          type: true,
          createdByReturn: retsales.salescreatedBy.userName,
          customerDisplayName:
            retsales.salesReturnSalesOrder.salesorderCustomer
              ?.customerCompanyName ||
            retsales.salesReturnSalesOrder.salesorderCustomer
              ?.customerContactName ||
            "-",
        };

        this.modalTotalAmt -= parseFloat(retsales.salesReturnTotal);
        this.modalTotalVAT -= parseFloat(retsales.salesReturnVAT);
        this.modalTotalNet -= parseFloat(retsales.salesReturnTotal);
        this.modalTotalGp -= parseFloat(retsales.salesMarginAmount);

        tempList.push(temp);
      });
    }

    this.selectedCustomerSummary = tempList;
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  closeModal() {
    this.isDetailModalOpen = false;
    this.selectedCustomerSummary = [];
  }
  navigateToSalesItems(salesOrder: any, type: any) {
    this.detailsLoading = true;
    this.invoiceDetails = [];
    if (type == 0) {
      this.salesEachItemDetailsModal.open();
      this.getTaxingSchemeBycompanyId(salesOrder.salesorderCompany.companyId);
      this.salesItems = [];
      this.service
        .getAllSalesDetailsById({ salesorderId: salesOrder.salesOrderId })
        .subscribe(async (rData: any) => {
          if (rData.status == "Success") {
            this.invoiceDetails = rData.data;
            rData.data.salesItems.forEach((item: any, index: number) => {
              if (Array.isArray(item.attributeList)) {
                const outputArray: any[] = [];
                item.attributeList.forEach((attrItem: any) => {
                  const parentAttribute = attrItem.itemattributeParentId;
                  const existingAttribute = outputArray.find(
                    (attr) => attr.attributeId === parentAttribute.attributeId
                  );
                  if (existingAttribute) {
                    existingAttribute.attributeValueItems.push(
                      attrItem.itemattributeValueId
                    );
                  } else {
                    const newAttribute = {
                      ...parentAttribute,
                      attributeValueItems: [attrItem.itemattributeValueId],
                    };
                    outputArray.push(newAttribute);
                  }
                });
                let temp = {
                  salesitemId: item.salesitemId,
                  salesitemAveragetcost: item.salesitemAveragetcost,
                  salesitem:
                    item.salesitemitemmaster.itemMaster.itemasterNumber,
                  salesitembrand:
                    item.salesitemitemmaster.iteminventoryBrandId.brandName,
                  salesitemtype: null,
                  attributevalueContent:
                    item.salesitemitemmaster.itemMaster.itemAttribute[0]
                      .itemattributeValueId.attributevalueContent,
                  salesitemitemmaster: item.salesitemitemmaster,
                  salesitemQuantity: item.salesitemQuantity,
                  salesitemUnitcost: item.salesitemUnitcost,
                  salesitemogUnitcost: item.salesitemUnitcost,
                  salesitemVAT: item.salesitemVAT,
                  amount: (
                    item.salesitemUnitcost * item.salesitemQuantity +
                    item.salesitemVAT * item.salesitemQuantity
                  ).toFixed(2),
                  attributeList: [outputArray],
                  salesItemName: this.toUpperCase(
                    item.salesitemitemmaster.itemMaster.itemasterName
                  ),
                };
                this.salesItems.push(temp);
              }
            });
            this.detailsLoading = false;
          } else {
            this.detailsLoading = false;
          }
        });
    } else {
      this.getTaxingSchemeBycompanyId(1);
      this.salesItems = [];
      this.service
        .getSalesOrderApprovalDetailsById({
          salesReturnId: salesOrder.salesReturnId,
        })
        .subscribe(async (rData: any) => {
          this.invoiceDetails = rData.data;
          if (rData.status == "Success") {
            rData.data.salesReturnItems.forEach((item: any, index: number) => {
              if (Array.isArray(item.attributeList)) {
                const outputArray: any[] = [];
                item.attributeList.forEach((attrItem: any) => {
                  const parentAttribute = attrItem.itemattributeParentId;
                  const existingAttribute = outputArray.find(
                    (attr) => attr.attributeId === parentAttribute.attributeId
                  );
                  if (existingAttribute) {
                    existingAttribute.attributeValueItems.push(
                      attrItem.itemattributeValueId
                    );
                  } else {
                    const newAttribute = {
                      ...parentAttribute,
                      attributeValueItems: [attrItem.itemattributeValueId],
                    };
                    outputArray.push(newAttribute);
                  }
                });
                let discountAmount = "0";
                let temp = {
                  salesitemId: item.salesReturnItemId,
                  salesitemAveragetcost: item.salesReturnItemAveragetcost,
                  salesitem: item.salesReturnItemsId.itemMaster.itemasterNumber,
                  salesitembrand:
                    item.salesReturnItemsId.iteminventoryBrandId.brandName,
                  salesitemtype: null,
                  attributevalueContent:
                    item.salesReturnItemsId.itemMaster.itemAttribute[0]
                      .itemattributeValueId.attributevalueContent,
                  salesitemitemmaster: item.salesReturnItemsId,
                  salesitemQuantity: item.salesItemQuantity,
                  salesitemUnitcost: item.salesItemUnitcost,
                  salesitemogUnitcost: item.salesItemUnitcost,
                  salesitemVAT: item.salesReturnItemVAT,
                  // "LSPcost": LSPprice,
                  // 'RSPcost': RSPprice,
                  amount: (
                    item.salesItemUnitcost * item.salesItemReturnedQuantity +
                    item.salesReturnItemVAT
                  ).toFixed(2),
                  attributeList: [outputArray],
                  salesItemName: this.toUpperCase(
                    item.salesReturnItemsId.itemMaster.itemasterName
                  ),
                  salesItemReturnedQuantity:
                    item.salesItemReturnedQuantity.toFixed(2),
                  salesReturnItemQuantity:
                    item.salesReturnItemQuantity.toFixed(2),
                };
                this.salesItems.push(temp);
              }
              // this.finalsalesItems = this.salesItems.value;
            });
            this.salesReturnDetailsModal.open();
            this.detailsLoading = false;
          } else {
            this.detailsLoading = false;
          }
        });
    }
  }
  getTaxingSchemeBycompanyId($event: any) {
    this.service
      .get_taxing_scheme_by_company({ companyId: $event })
      .subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.vat = rData.data.taxingRate;
        }
      });
  }
}
