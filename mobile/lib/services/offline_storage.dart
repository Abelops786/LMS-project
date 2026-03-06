import 'dart:io';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:hive/hive.dart';
import 'package:path_provider/path_provider.dart';

class OfflineStorageService {
  final _storage = const FlutterSecureStorage();
  late Box _videoBox;

  Future<void> init() async {
    final appDir = await getApplicationDocumentsDirectory();
    Hive.init(appDir.path);
    
    // Securely store/retrieve encryption key for Hive
    String? key = await _storage.read(key: 'hive_encryption_key');
    if (key == null) {
      final newKey = Hive.generateSecureKey();
      await _storage.write(key: 'hive_encryption_key', value: newKey.toString());
      key = newKey.toString();
    }
    
    _videoBox = await Hive.openBox('offline_videos', encryptionCipher: HiveAesCipher(key.codeUnits));
  }

  Future<void> saveVideoMetadata(String id, Map<String, dynamic> metadata) async {
    await _videoBox.put(id, metadata);
  }

  Future<String> getLocalVideoPath(String id) async {
    final metadata = _videoBox.get(id);
    return metadata['localPath'];
  }
}
