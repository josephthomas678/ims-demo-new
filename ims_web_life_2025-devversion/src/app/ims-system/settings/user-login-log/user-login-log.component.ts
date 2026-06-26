import { Component } from '@angular/core';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-login-log',
  templateUrl: './user-login-log.component.html',
  styleUrls: ['./user-login-log.component.css']
})
export class UserLoginLogComponent {

  cols: any[]  = [
  { field: 'loginId', title: '#', width: 80 },
  { field: 'loginUsername', title: 'loginUsername' },
  { field: 'loginEmail', title: 'Username' },
  { field: 'loginClientIp', title: 'IP Address' },
  { field: 'loginStatus', title: 'Status' },
  { field: 'loginFailureReason', title: 'Reason' },
  { field: 'loginuserLocation', title: 'Location' },
  { field: 'loginuserLatLong', title: 'Map Location' },
  { field: 'loginLoginTime', title: 'Logged Time' }
];

 logList: any[] = [];
 totalRows = 0;
loadFlag = false;
logFilters = {
  page: 1,
  size: 10,
  username: '',
  status: ''
};

    constructor(
      private logService: PostAuthService
    ) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {

  const payload = {
    page: this.logFilters.page,
    size: this.logFilters.size,
    // username: this.logFilters.username,
    // status: this.logFilters.status
  };
    this.logService.getLoginLogs(payload).subscribe({
      next: (rData) => {
    this.logList = rData.data.content;
          this.logList = rData.data.content.map((element: any) => {
        return {
          ...element,
          loginId:"LOG-"+ element?.loginId
        };
      });
    this.totalRows = rData.data.totalElements;
    this.loadFlag = false;
      },
      error: (err) => console.error(err)
    });
  }

  changeServer(event: any) {
  console.log("--------event-------",event);
  this.logFilters.page = event.current_page;
  this.logFilters.size = event.pagesize;
  this.loadLogs();
}

filterLogs() {
  this.logFilters.page = 0;
  this.loadLogs();
}

openMap(locationJson: string) {
  try {
    if (!locationJson) {
      Swal.fire("Invalid Location", "Coordinates not available", "warning");
      return;
    }

    const loc = JSON.parse(locationJson);

    const latitude = loc.latitude;
    const longitude = loc.longitude;

    if (!latitude || !longitude) {
      Swal.fire("Invalid Location", "Coordinates missing", "warning");
      return;
    }

    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    window.open(url, "_blank");

  } catch (err) {
    console.error("Invalid JSON format:", err);
    Swal.fire("Error", "Invalid location format", "error");
  }
}

}
