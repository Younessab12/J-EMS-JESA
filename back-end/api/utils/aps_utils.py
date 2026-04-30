from urllib.parse import quote
from pathlib import Path
import base64
from dotenv import load_dotenv
import os
import json
import uuid
import requests
import time
from api.utils.azure import generate_upload_url, generate_download_url


# --- Load .env ---
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path, override=True)


# # --- Utility function ---
# def parse_parameters(params):
#     parsed_parameters = {}
#     for tab in params:
#         tab_name = tab.get("tabName")  # (kept for future use)
#         content = tab.get("content", [])
#         for param in content:
#             value = param.get("value")
#             code = param.get("code")
#             if code:  # ✅ avoid None keys
#                 parsed_parameters[code] = value
#     return parsed_parameters


# --- Utility function ---
def parse_parameters(params):
    """
    Parse parameters from the dynamic tabs structure.
    Handles regular fields and table types.
    
    For tables:
    - Extracts column names (codes) from the "columns" array
    - Creates lists for each column based on row data
    - Example: A table with columns ["Course", "PlateHeights", "PlatesTHKs"]
              creates: {"PlateHeights": [3000, 2500, 1500], "PlatesTHKs": [12, 12, 10]}
    """
    parsed_parameters = {}
    
    for tab in params:
        tab_name = tab.get("tabName")  # (kept for future use)
        content = tab.get("content", [])
        
        for param in content:
            param_type = param.get("type")
            code = param.get("code")
            value = param.get("value")
            
            if not code:  # ✅ skip if no code
                continue
            
            if param_type == "table":
                # Handle table type
                if isinstance(value, dict):
                    columns = value.get("columns", [])
                    rows = value.get("rows", [])
                    
                    # Initialize lists for each column (skip first column if it's just labels)
                    for col_idx, col_name in enumerate(columns):
                        # Skip label columns (like "Course", "Metric", etc.)
                        # Only process columns that look like data codes
                        if col_idx == 0:  # Skip first column (usually labels)
                            continue
                        
                        # Extract values from each row for this column
                        col_values = []
                        for row in rows:
                            if isinstance(row, list) and len(row) > col_idx:
                                cell = row[col_idx]
                                if isinstance(cell, dict):
                                    cell_value = cell.get("value")
                                    # Try to convert to number if possible
                                    try:
                                        cell_value = float(cell_value) if '.' in str(cell_value) else int(cell_value)
                                    except (ValueError, TypeError):
                                        pass  # Keep as string
                                    col_values.append(cell_value)
                        
                        # Store the column data with the column name as key
                        parsed_parameters[col_name] = col_values
            else:
                # Handle regular fields (number, string, select, input)
                # Try to convert to appropriate type
                if param_type == "number":
                    try:
                        value = float(value) if '.' in str(value) else int(value)
                    except (ValueError, TypeError):
                        pass  # Keep original value
                elif param_type == "select":
                    # Convert string booleans to actual booleans
                    if value in ["true", "false"]:
                        value = value == "true"
                
                parsed_parameters[code] = value
    print("Parsed Parameters:", parsed_parameters)
    return parsed_parameters

# --- Main APS Design Generator Class ---
class APSDesignGenerator:
    def __init__(self, params, manager, root_filenames=None):
        if root_filenames is None:
            root_filenames = ["Tank.iam", None, None]

        # --- Environment Variables ---
        self.APS_CLIENT_ID = os.getenv("APS_CLIENT_ID")
        self.APS_CLIENT_SECRET = os.getenv("APS_CLIENT_SECRET")
        self.NICKNAME = os.getenv("NICKNAME")
        self.APS_BUCKET = os.getenv("APS_BUCKET")
        self.ACTIVITYNAME = os.getenv("ACTIVITYNAME")

        # --- Static Info ---
        self.ALIAS = "dev"
        self.bundle_name = "DesignAutomationForInventor2Plugin.bundle.zip"
        self.work_dir = Path(__file__).resolve().parent

        # --- File Identifiers ---
        self.result_urn = f"urn:adsk.objects:os.object:{self.APS_BUCKET}/output_{uuid.uuid4()}.zip"
        self.result_2D_urn_DEV = f"urn:adsk.objects:os.object:{self.APS_BUCKET}/output2D_DEV_{uuid.uuid4()}.dwg"
        self.result_2D_urn_GA = f"urn:adsk.objects:os.object:{self.APS_BUCKET}/output2D_GA_{uuid.uuid4()}.dwg"
        self.urns = [self.result_urn, self.result_2D_urn_DEV, self.result_2D_urn_GA]
        self.root_filenames = root_filenames
        self.file_names = ["3DModel", "2D_DEV", "2D_GA."]

        # --- Params and Manager ---
        self.params = params
        self.manager = manager
        self.access_token = None

        # --- Authentication ---
        response = self.get_access_token()
        if response.status_code == 200:
            self.access_token = response.json().get("access_token")
        else:
            raise Exception(f"Failed to get access token: {response.text}")

    def get_access_token(self):
        """Obtain Autodesk APS token."""
        response = requests.post(
            "https://developer.api.autodesk.com/authentication/v2/token",
            data={
                "grant_type": "client_credentials",
                "client_id": self.APS_CLIENT_ID,
                "client_secret": self.APS_CLIENT_SECRET,
                "scope": "code:all bucket:create bucket:read data:create data:write data:read",
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        print("Access token response:", response.status_code)
        return response

    def create_workitem(self):
        """Create APS workitem."""
        try:
            if isinstance(self.params, dict):
                params_data = self.params
            else:
                params_data = json.loads(self.params)
            minified_params_content = json.dumps(params_data, separators=(",", ":"))
        except json.JSONDecodeError:
            raise ValueError("❌ Invalid JSON provided for params.")

        data_uri = f"data:application/json,{quote(minified_params_content)}"
        file_name = self.result_urn.split("/")[-1]
        
        body = {
            "activityId": f"{self.NICKNAME}.{self.ACTIVITYNAME}+{self.ALIAS}",
            "arguments": {
                "InputAssembly": {
                    "url": f"urn:adsk.objects:os.object:{self.APS_BUCKET}/empty_assembly.iam",
                    "verb": "get",
                    "headers": {"Authorization": f"Bearer {self.access_token}"},
                },
                "InputParamsJson": {"url": data_uri, "verb": "get"},
                "Inputs": {
                    "url": f"urn:adsk.objects:os.object:{self.APS_BUCKET}/input.zip",
                    "verb": "get",
                    "headers": {"Authorization": f"Bearer {self.access_token}"},
                },
                "OutputZip": {
                    "url": self.result_urn,
                    "verb": "put",
                    "headers": {"Authorization": f"Bearer {self.access_token}"},
                },
                "Output2DDevelop": {
                    "url": self.result_2D_urn_DEV,
                    "verb": "put",
                    "headers": {"Authorization": f"Bearer {self.access_token}"},
                },
                "Output2DGA": {
                    "url": self.result_2D_urn_GA,
                    "verb": "put",
                    "headers": {"Authorization": f"Bearer {self.access_token}"},
                },
                "OutputZipAzure": {
                    "url": generate_upload_url(f"designs/{file_name}"),
                    "verb": "put",
                    "headers": {
                        "x-ms-blob-type": "BlockBlob",
                        "Content-Type": "application/zip"
                    }
                },
                
            },
        }

        response = requests.post(
            "https://developer.api.autodesk.com/da/us-east/v3/workitems",
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Content-Type": "application/json",
            },
            json=body,
        )
        print("Workitem creation:", response.status_code)
        return response

    def get_workitem_status(self, workitem_id):
        res = requests.get(
            f"https://developer.api.autodesk.com/da/us-east/v3/workitems/{workitem_id}",
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Content-Type": "application/json",
            },
        )
        print("Workitem status:", res.status_code, res.json())
        return res

    def code_urn_to_base64(self, urn: str) -> str:
        """Convert URN string to URL-safe Base64."""
        urn_bytes = urn.encode("utf-8")
        base64_string = base64.b64encode(urn_bytes).decode("utf-8")
        return base64_string.replace("+", "-").replace("/", "_").rstrip("=")

    def translate_to_SVF2(self, urn, root_filename=None):
        coded_urn = self.code_urn_to_base64(urn)
        data = {
            "input": {
                "urn": coded_urn,
                **({"rootFilename": root_filename, "compressedUrn": True} if root_filename else {}),
            },
            "output": {"formats": [{"type": "svf2", "views": ["2d", "3d"]}]},
        }

        response = requests.post(
            "https://developer.api.autodesk.com/modelderivative/v2/designdata/job",
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Content-Type": "application/json",
            },
            json=data,
        )
        return response

    def check_translation_status(self, urn):
        coded_urn = self.code_urn_to_base64(urn)
        response = requests.get(
            f"https://developer.api.autodesk.com/modelderivative/v2/designdata/{coded_urn}/manifest",
            headers={
                "Authorization": f"Bearer {self.access_token}",
                "Content-Type": "application/json",
            },
        )
        return response

    def get_signed_url_from_aps(self):
        """Get signed download URL for APS output."""
        file_name = self.result_urn.split("/")[-1]
        url = f"https://developer.api.autodesk.com/oss/v2/buckets/{self.APS_BUCKET}/objects/{file_name}/signeds3download"

        response = requests.get(url, headers={"Authorization": f"Bearer {self.access_token}"})
        response.raise_for_status()
        data = response.json()
        print("APS signed URL:", data)
        return data.get("url")

    def upload_to_azure(self):
        """Download result from APS and upload it to Azure."""
        file_name = self.result_urn.split("/")[-1]
        aps_signed_url = self.get_signed_url_from_aps()
        print("APS Signed URL:", aps_signed_url)
        print("Downloading from APS and uploading to Azure...")
        # Download from APS
        resp = requests.get(aps_signed_url)
        resp.raise_for_status()

        # Upload to Azure
        azure_upload_url = generate_upload_url(f"designs/{file_name}")
        print("Azure Upload URL:", azure_upload_url)
        upload_resp = requests.put(
            azure_upload_url,
            data=resp.content,
            headers={"x-ms-blob-type": "BlockBlob"},
        )
        upload_resp.raise_for_status()
        print("✅ APS file uploaded to Azure successfully")

    def run(self):
        """Main workflow execution."""
        start_time = time.time()
        self.manager.update_status("running", "Work item is being created")

        # Create WorkItem
        work_item_res = self.create_workitem()
        if work_item_res.status_code not in (200, 201):
            self.manager.update_status("failed", f"Failed to create work item: {work_item_res.text}")
            print("❌ Failed to create work item:", work_item_res.text)
            print("❌ Work item creation response:", work_item_res.status_code, work_item_res)
            raise Exception(f"Failed to create work item: {work_item_res.text}")

        self.work_item_id = work_item_res.json().get("id")
        print(f"Work item ID: {self.work_item_id}")
        self.manager.update_status("running", "Work item created, waiting for completion")

        # Polling loop
        while True:
            time.sleep(10)
            status_res = self.get_workitem_status(self.work_item_id)
            if status_res.status_code != 200:
                raise Exception(f"Failed to get work item status: {status_res.text}")

            status = status_res.json().get("status")
            if status == "success":
                print("✅ Work item completed successfully")
                break
            elif status in ("failed", "failedInstructions", "cancelled","failedUpload"):
                raise Exception(f"Work item failed: {status_res.text}")
            else:
                print(f"Work item status: {status}, polling again...")

        # --- Translation Loop ---
        self.manager.update_status("running", "Translating designs to SVF2...")
        self.results = []
        for i, urn in enumerate(self.urns):
            translation_res = self.translate_to_SVF2(urn, self.root_filenames[i])
            if translation_res.status_code not in (200, 201):
                raise Exception(f"Failed to start translation: {translation_res.text}")

            # Poll translation
            while True:
                time.sleep(10)
                status_res = self.check_translation_status(urn)
                if status_res.status_code != 200:
                    raise Exception(f"Failed to get translation status: {status_res.text}")

                status = status_res.json().get("status")
                if status == "success" or (status_res.json().get("progress") == "complete" and status != "failed"):
                    self.results.append({"urn": urn, "root_filename": self.file_names[i]})
                    break
                elif status == "failed":
                    raise Exception(f"Translation failed: {status_res.text}")
                else:
                    print(f"Translation status: {status}, polling again...")


        # --- Save design to DB ---
        from api.models import APSDesigns
        design, created = APSDesigns.objects.get_or_create(
            project=self.manager.project,
            urn=self.result_urn,
            defaults={
                "file_path": f"designs/{self.result_urn.split('/')[-1]}",
                "created_by": self.manager.user,
                "updated_by": self.manager.user,
            },
        )
        if not created:
            design.updated_by = self.manager.user
            design.save()

        duration = time.time() - start_time
        self.manager.update_status("completed", "Design generated successfully", {"results": self.results, "duration": duration})
        return self.result_urn
