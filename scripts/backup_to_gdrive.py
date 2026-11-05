import os
import sys
import zipfile
import shutil
from datetime import datetime

def create_backup():
    project_dir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_filename = f"AL-Sultan_webstore_backup_{timestamp}.zip"
    
    # Destination directories
    local_temp_zip = os.path.join(project_dir, backup_filename)
    gdrive_dir = r"G:\My Drive\AL-Sultan_Backups"
    local_backup_dir = r"D:\AL-Sultan_backups"
    
    # Directories/patterns to exclude
    exclude_dirs = {"node_modules", ".git", "__pycache__", ".vscode", ".idea", "dist", "backups"}
    exclude_exts = {".zip", ".tmp", ".log"}
    
    print(f"Creating backup from: {project_dir}")
    print(f"Archive filename: {backup_filename}")
    
    total_files = 0
    total_bytes = 0
    
    with zipfile.ZipFile(local_temp_zip, "w", zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(project_dir):
            # Prune excluded directories in-place
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in exclude_exts:
                    continue
                if file.startswith("AL-Sultan_webstore_backup_"):
                    continue
                
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, project_dir)
                
                file_size = os.path.getsize(full_path)
                zipf.write(full_path, rel_path)
                total_files += 1
                total_bytes += file_size

    archive_size = os.path.getsize(local_temp_zip)
    print(f"Compressed {total_files} files ({total_bytes / (1024*1024):.2f} MB uncompressed) into {archive_size / (1024*1024):.2f} MB")
    
    # Save a local persistent backup copy on D: drive
    os.makedirs(local_backup_dir, exist_ok=True)
    local_dest = os.path.join(local_backup_dir, backup_filename)
    shutil.copy2(local_temp_zip, local_dest)
    print(f"Saved local backup: {local_dest} ({os.path.getsize(local_dest) / 1024:.1f} KB)")

    # Upload to Google Drive destination
    gdrive_success = False
    gdrive_dest = None
    try:
        os.makedirs(gdrive_dir, exist_ok=True)
        gdrive_dest = os.path.join(gdrive_dir, backup_filename)
        shutil.copy2(local_temp_zip, gdrive_dest)
        if os.path.exists(gdrive_dest) and os.path.getsize(gdrive_dest) == archive_size:
            gdrive_success = True
            print(f"Successfully uploaded to Google Drive: {gdrive_dest} ({os.path.getsize(gdrive_dest) / 1024:.1f} KB)")
    except Exception as e:
        print(f"Error copying to '{gdrive_dir}': {e}")
        gdrive_fallback = r"G:\My Drive"
        if os.path.exists(gdrive_fallback):
            try:
                gdrive_dest = os.path.join(gdrive_fallback, backup_filename)
                shutil.copy2(local_temp_zip, gdrive_dest)
                if os.path.exists(gdrive_dest) and os.path.getsize(gdrive_dest) == archive_size:
                    gdrive_success = True
                    print(f"Copied to root of Google Drive: {gdrive_dest}")
            except Exception as fe:
                print(f"Fallback upload to Google Drive failed: {fe}")

    # Remove temporary zip in project root to keep project directory clean
    if os.path.exists(local_temp_zip):
        os.remove(local_temp_zip)
        print(f"Cleaned up temporary archive in project root.")

    print("\n" + "="*50)
    print("BACKUP SUMMARY")
    print(f"Timestamp: {timestamp}")
    print(f"Archive Name: {backup_filename}")
    print(f"Archive Size: {archive_size / 1024:.2f} KB ({archive_size} bytes)")
    print(f"Total Files Archived: {total_files}")
    print(f"Local Backup Location: {local_dest}")
    if gdrive_success:
        print(f"Google Drive Backup: {gdrive_dest} (SUCCESS)")
    else:
        print(f"Google Drive Backup: FAILED / NOT ACCESSIBLE")
    print("="*50)
    return backup_filename

if __name__ == "__main__":
    create_backup()
