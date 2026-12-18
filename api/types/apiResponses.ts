export interface CreateEndUserRequest {
  phone: string;
  vin: string;
  vehicleModel: string;
  registrationNumber: string;
  organizationId: string;
}

export interface EndUserCreationResponse {
  EmployeeId: number;
  OrganizationId: number;
  RoleID: number;
  MasterRoleID: number;
  RoleName: string;
  EmployeeDisplayName: string;
  MobileNumber: string;
  Token: string;
  RefreshToken: string;
  ErrorCode: number;
  ErrorDetail: string;
}

export interface HmclMobileLoginResponse {
  EmployeeId: number;
  Token: string;
}

export interface AutoChargeRequest {
  UserId: number;
  OrganizationId: number;
  EnableAutoCharge: boolean;
}

export interface AutoChargeResponse {
  statusCode: number;
  isError: boolean;
  errorMessage: null;
  successMessage: string;
  data: number;
}
