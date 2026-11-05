import os
import sys
import zipfile
import shutil
from datetime import datetime

def create_backup():
    project_dir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_filename = f"AL-Sultan_webstore_backup_{timestamp}.zip"
    
    # Destination in CURRENT FOLDER
    local_zip_path = os.path.join(project_dir, backup_filename)
    
    # Directories/patterns to exclude
    exclude_dirs = {"node_modules", ".git", "__pycache__", ".vscode", ".idea", "dist", ".firebase", "backups"}
    exclude_exts = {".zip", ".tmp", ".log"}
    
    print(f"Project directory: {project_dir}")
    print(f"Creating local backup zip in current directory: {local_zip_path}")
    
    total_files = 0
    total_bytes = 0
    
    with zipfile.ZipFile(local_zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(project_dir):
            # Prune excluded directories in-place
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in exclude_exts or file.endswith(".zip"):
                    continue
                
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, project_dir)
                
                file_size = os.path.getsize(full_path)
                zipf.write(full_path, rel_path)
                total_files += 1
                total_bytes += file_size

    archive_size = os.path.getsize(local_zip_path)
    print(f"SUCCESS: Compressed {total_files} files ({total_bytes / (1024*1024):.2f} MB uncompressed) into {archive_size / (1024*1024):.2f} MB ({archive_size:,} bytes)")
    print(f"Backup saved in current folder: {local_zip_path}")

    # Also keep a copy in D:\\AL-Sultan_backups for safety
    try:
        local_backup_dir = r"D:\AL-Sultan_backups"
        os.makedirs(local_backup_dir, exist_ok=True)
        shutil.copy2(local_zip_path, os.path.join(local_backup_dir, backup_filename))
        print(f"Secondary backup saved to: {os.path.join(local_backup_dir, backup_filename)}")
    except Exception as e:
        print(f"Secondary backup notice: {e}")

    # Also copy to G:\\My Drive\\AL-Sultan_Backups if accessible
    try:
        gdrive_dir = r"G:\My Drive\AL-Sultan_Backups"
        if os.path.exists(gdrive_dir):
            shutil.copy2(local_zip_path, os.path.join(gdrive_dir, backup_filename))
            print(f"Google Drive synced: {os.path.join(gdrive_dir, backup_filename)}")
    except Exception as e:
        pass

    return local_zip_path, archive_size, total_files

if __name__ == "__main__":
    create_backup()
